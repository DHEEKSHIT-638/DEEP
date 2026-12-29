import os
import shutil
from pathlib import Path
from typing import Optional, List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.core.config import settings
from backend.app.models.document import ScanBatch, ExceptionRecord, Script, ScriptPage
from backend.app.models.audit import AuditLog
from backend.app.schemas.evaluation import GovernanceActionRequest
from backend.app.worker.scanner import process_scanned_batch, compute_file_sha256

router = APIRouter(prefix="/scan", tags=["Scan Center & Ingestion Pipeline"])

@router.get("/batches")
def list_batches(db: Session = Depends(get_db)):
    batches = db.query(ScanBatch).order_by(ScanBatch.uploaded_at.desc()).all()
    return [
        {
            "id": b.id,
            "exam": b.exam_title,
            "pages": b.total_pages,
            "scripts": b.scripts_detected,
            "confidence": b.confidence,
            "uploadedAt": b.uploaded_at.strftime("%Y-%m-%d %H:%M"),
            "status": b.status,
            "operator": b.operator_name,
            "exceptions": b.exception_count,
            "stage": b.stage,
        }
        for b in batches
    ]

@router.get("/batches/{batch_id}/details")
def get_batch_details(batch_id: str, db: Session = Depends(get_db)):
    batch = db.query(ScanBatch).filter(ScanBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    
    scripts = db.query(Script).filter(Script.batch_id == batch_id).all()
    exceptions = db.query(ExceptionRecord).filter(ExceptionRecord.batch_id == batch_id).all()

    return {
        "id": batch.id,
        "exam": batch.exam_title,
        "subject_code": batch.subject_code,
        "total_pages": batch.total_pages,
        "scripts_detected": batch.scripts_detected,
        "confidence": batch.confidence,
        "status": batch.status,
        "stage": batch.stage,
        "operator": batch.operator_name,
        "uploaded_at": batch.uploaded_at.strftime("%Y-%m-%d %H:%M:%S UTC"),
        "scripts": [
            {
                "id": s.id,
                "pages": s.total_pages,
                "hidden_pages": s.hidden_pages,
                "evaluable_pages": max(1, s.total_pages - s.hidden_pages),
                "quality_score": s.quality_score,
                "sha256_hash": s.sha256_hash,
                "status": s.status,
                "has_pdf": os.path.exists(s.pdf_path) if s.pdf_path else False,
            }
            for s in scripts
        ],
        "exceptions": [
            {
                "id": e.id,
                "page_range": e.page_range,
                "reason": e.reason,
                "severity": e.severity,
                "suggested": e.suggested_action,
                "is_resolved": e.is_resolved,
            }
            for e in exceptions
        ]
    }

@router.post("/upload")
async def upload_batch(
    file: UploadFile = File(...),
    batch_name: Optional[str] = Form(None),
    exam_title: Optional[str] = Form("24CS501 · Operating Systems"),
    subject_code: Optional[str] = Form("24CS501"),
    expected_scripts: Optional[int] = Form(4),
    db: Session = Depends(get_db)
):
    """
    Ingests an authentic multi-page exam scan PDF, performs barcode indexing,
    splits into individual booklets, masks cover pages, and seals with SHA-256 hashes.
    """
    # 1. Determine batch ID
    count_batches = db.query(ScanBatch).count()
    code_tag = "OS" if "501" in (subject_code or "") else "CD" if "502" in (subject_code or "") else "GEN"
    batch_id = batch_name.strip() if batch_name and batch_name.strip() else f"BATCH-2025-{code_tag}-{str(count_batches + 1).zfill(3)}"

    # Check if duplicate batch ID exists
    existing = db.query(ScanBatch).filter(ScanBatch.id == batch_id).first()
    if existing:
        batch_id = f"{batch_id}-{int(datetime.now().timestamp()) % 1000}"

    batch_dir = settings.BATCHES_PATH / batch_id
    batch_dir.mkdir(parents=True, exist_ok=True)
    raw_pdf_path = batch_dir / "raw.pdf"

    # Save uploaded file
    with open(raw_pdf_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    raw_file_sha = compute_file_sha256(raw_pdf_path)

    # 2. Determine sequence offset for scripts
    total_existing_scripts = db.query(Script).count()
    start_seq = 9100 + total_existing_scripts

    # 3. Process the batch through worker pipeline
    result = process_scanned_batch(
        batch_id=batch_id,
        subject_code=subject_code or "24CS501",
        raw_pdf_path=raw_pdf_path,
        expected_scripts=expected_scripts or 4,
        start_script_seq=start_seq
    )

    # 4. Save ScanBatch to DB
    scan_batch = ScanBatch(
        id=batch_id,
        exam_title=exam_title or "24CS501 · Operating Systems",
        subject_code=subject_code or "24CS501",
        total_pages=result["total_pages"],
        scripts_detected=result["scripts_detected"],
        confidence=result["confidence"],
        status="validated",
        operator_name="S. Kulkarni (Scan Operator)",
        exception_count=len(result["exceptions"]),
        stage=5,
        uploaded_at=datetime.now(timezone.utc),
    )
    db.add(scan_batch)

    # 5. Save generated scripts to DB
    for s_info in result["scripts"]:
        new_script = Script(
            id=s_info["id"],
            batch_id=batch_id,
            schedule_code=None,
            subject_code=subject_code or "24CS501",
            total_pages=s_info["pages"],
            hidden_pages=s_info["hidden_pages"],
            quality_score=s_info["quality"],
            sha256_hash=s_info["sha256_hash"],
            status="unallocated",
            cycle="Primary",
            current_score=None,
            max_score=70.0,
            active_time="—",
            corrected_count=0,
            total_questions=20,
            pdf_path=s_info["pdf_path"],
            created_at=datetime.now(timezone.utc),
        )
        db.add(new_script)

        # Create script pages
        for p_idx in range(1, s_info["pages"] + 1):
            is_hidden = p_idx <= s_info["hidden_pages"]
            page_rec = ScriptPage(
                script_id=s_info["id"],
                page_number=p_idx,
                is_hidden=is_hidden,
                is_visited=False,
                is_annotated=False,
                image_path=None
            )
            db.add(page_rec)

    # 6. Save exceptions to DB
    for ex in result["exceptions"]:
        ex_rec = ExceptionRecord(
            id=ex["id"],
            batch_id=batch_id,
            script_id=None,
            page_range=ex["page_range"],
            reason=ex["reason"],
            severity=ex["severity"],
            suggested_action=ex["suggested"],
            is_resolved=False,
            created_at=datetime.now(timezone.utc)
        )
        db.add(ex_rec)

    # 7. Add Cryptographic Audit Log
    seal = AuditLog.compute_seal(
        "S. Kulkarni (Scan Operator)",
        "INGEST_BATCH",
        "ScanBatch",
        batch_id,
        datetime.now(timezone.utc).isoformat()
    )
    audit = AuditLog(
        actor_name="S. Kulkarni",
        actor_role="scanner",
        action="INGEST_BATCH",
        entity_type="ScanBatch",
        entity_id=batch_id,
        reason=f"Ingested {result['total_pages']} pages, recognized {result['scripts_detected']} scripts. Raw SHA256: {raw_file_sha[:16]}...",
        sha256_seal=seal
    )
    db.add(audit)
    db.commit()

    return {
        "status": "success",
        "batch_id": batch_id,
        "exam_title": scan_batch.exam_title,
        "total_pages": result["total_pages"],
        "scripts_detected": result["scripts_detected"],
        "confidence": result["confidence"],
        "raw_sha256": raw_file_sha,
        "scripts": result["scripts"],
        "exceptions": result["exceptions"],
        "message": f"Successfully ingested batch {batch_id}. Detected {result['scripts_detected']} booklets across {result['total_pages']} pages."
    }

@router.get("/sample-batch")
def get_sample_batch_pdf():
    sample_path = settings.STORAGE_PATH / "sample_batches" / "BATCH_2025_OS_24CS501_EXAM_SCAN.pdf"
    if not sample_path.exists():
        from generate_sample_batch import generate_pdf
        generate_pdf()
    return FileResponse(
        path=str(sample_path),
        media_type="application/pdf",
        filename="BATCH_2025_OS_24CS501_EXAM_SCAN.pdf"
    )

@router.get("/scripts/{script_id}/pdf")
def get_script_pdf(script_id: str, db: Session = Depends(get_db)):
    script = db.query(Script).filter(Script.id == script_id).first()
    if not script or not script.pdf_path:
        raise HTTPException(status_code=404, detail="Script PDF not found")
    
    pdf_path = Path(script.pdf_path)
    if not pdf_path.exists():
        raise HTTPException(status_code=404, detail="Script PDF file does not exist on disk")
        
    return FileResponse(
        path=str(pdf_path),
        media_type="application/pdf",
        filename=f"{script_id}.pdf"
    )

@router.get("/batches/{batch_id}/raw-pdf")
def get_batch_raw_pdf(batch_id: str, db: Session = Depends(get_db)):
    batch_dir = settings.BATCHES_PATH / batch_id
    raw_pdf_path = batch_dir / "raw.pdf"
    if not raw_pdf_path.exists():
        raise HTTPException(status_code=404, detail="Raw batch PDF not found")
    
    return FileResponse(
        path=str(raw_pdf_path),
        media_type="application/pdf",
        filename=f"{batch_id}_RAW.pdf"
    )

@router.get("/exceptions")
def list_exceptions(db: Session = Depends(get_db)):
    exceptions = db.query(ExceptionRecord).filter(ExceptionRecord.is_resolved == False).all()
    return [
        {
            "id": e.id,
            "batch": e.batch_id,
            "page": e.page_range,
            "reason": e.reason,
            "severity": e.severity,
            "suggested": e.suggested_action,
            "at": "Just now",
        }
        for e in exceptions
    ]

@router.post("/exceptions/{exception_id}/resolve")
def resolve_exception(exception_id: str, req: GovernanceActionRequest, db: Session = Depends(get_db)):
    ex = db.query(ExceptionRecord).filter(ExceptionRecord.id == exception_id).first()
    if not ex:
        raise HTTPException(status_code=404, detail="Exception record not found")
    
    ex.is_resolved = True
    
    # Audit log
    seal = AuditLog.compute_seal("Scanner Operator", "RESOLVE_EXCEPTION", "ExceptionRecord", exception_id, "now")
    audit = AuditLog(
        actor_name="S. Kulkarni",
        actor_role="scanner",
        action="RESOLVE_EXCEPTION",
        entity_type="ExceptionRecord",
        entity_id=exception_id,
        reason=req.reason,
        sha256_seal=seal
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success", "message": f"Exception {exception_id} resolved"}

@router.post("/batches/{batch_id}/release")
def release_batch(batch_id: str, db: Session = Depends(get_db)):
    batch = db.query(ScanBatch).filter(ScanBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    
    batch.status = "released"
    batch.stage = 6
    db.commit()
    return {"status": "success", "message": f"Batch {batch_id} released for allocation"}
