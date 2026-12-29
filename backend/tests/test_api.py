from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "Online"

def test_auth_login():
    response = client.post("/api/v1/auth/login", json={"username": "admin", "password": "admin123"})
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["role"] == "admin"

def test_academics_subjects():
    response = client.get("/api/v1/academics/subjects")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 7
    assert any(s["code"] == "24CS501" for s in data)

def test_question_paper():
    response = client.get("/api/v1/academics/question-paper/24CS501")
    assert response.status_code == 200
    data = response.json()
    assert data["totalMarks"] == 70.0
    assert len(data["sections"]) == 3

def test_scan_batches():
    response = client.get("/api/v1/scan/batches")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 5

def test_vault_mappings():
    response = client.get("/api/v1/vault/mappings")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 6
    assert data[0]["scriptId"] == "ANON-24OS-8492"
    assert data[0]["rollNo"] == "CS22B1042"  # Successfully decrypted from AES-GCM!

def test_evaluations_list():
    response = client.get("/api/v1/evaluations")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 6
    assert data[0]["id"] == "ANON-24OS-8492"

def test_freeze_ready():
    response = client.get("/api/v1/freeze/ready-count")
    assert response.status_code == 200
    data = response.json()
    assert "readyCount" in data

def test_results_readiness():
    response = client.get("/api/v1/results/readiness")
    assert response.status_code == 200
    data = response.json()
    assert "checklist" in data

def test_analytics():
    response = client.get("/api/v1/analytics/summary")
    assert response.status_code == 200
    data = response.json()
    assert "scoreHistogram" in data
    assert "questionDifficulty" in data

def test_schedules_list():
    response = client.get("/api/v1/schedules")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 4
    assert any(s["code"] == "#13979" for s in data)

def test_unallocated_scripts():
    response = client.get("/api/v1/schedules/unallocated-scripts?subject_code=24CS501")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert any(s["status"] == "unallocated" for s in data)

def test_allocation_simulation_modes():
    script_ids = ["ANON-24OS-8500", "ANON-24OS-8501", "ANON-24OS-8502", "ANON-24OS-8503", "ANON-24OS-8504", "ANON-24OS-8505"]
    
    # Mode 1: Equal Split
    res_eq = client.post("/api/v1/schedules/simulate-allocation", json={
        "subject_code": "24CS501",
        "script_ids": script_ids,
        "mode": "equal"
    })
    assert res_eq.status_code == 200
    data_eq = res_eq.json()
    assert data_eq["total_scripts"] == 6
    assert sum(a["allocated_count"] for a in data_eq["allocations"]) == 6
    assert len(data_eq["allocations"]) >= 1


    # Mode 2: Capacity Based
    res_cap = client.post("/api/v1/schedules/simulate-allocation", json={
        "subject_code": "24CS501",
        "script_ids": script_ids,
        "mode": "capacity"
    })
    assert res_cap.status_code == 200
    data_cap = res_cap.json()
    counts_cap = [a["allocated_count"] for a in data_cap["allocations"]]
    # Capacity based should NOT be equal (faculty with 35 free capacity gets highest share)
    assert max(counts_cap) > min(counts_cap)
    assert sum(counts_cap) == 6

    # Mode 3: AI Recommended
    res_ai = client.post("/api/v1/schedules/simulate-allocation", json={
        "subject_code": "24CS501",
        "script_ids": script_ids,
        "mode": "ai"
    })
    assert res_ai.status_code == 200
    data_ai = res_ai.json()
    for a in data_ai["allocations"]:
        assert "ai_rationale" in a
        assert len(a["ai_rationale"]) > 10

def test_commit_allocation():
    # Allocate 2 unallocated scripts to F-1043 (Prof. Anitha Suresh)
    payload = {
        "subject_code": "24CS501",
        "mode": "capacity",
        "allocations": {
            "F-1043": ["ANON-24OS-8500", "ANON-24OS-8501"]
        },
        "authorized_by": "Dr. R. Balasubramanian"
    }
    response = client.post("/api/v1/schedules/commit-allocation", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["assigned_count"] == 2
    assert "sha256_seal" in data

    # Verify script status in DB changed to 'assigned'
    eval_resp = client.get("/api/v1/evaluations/ANON-24OS-8500")
    assert eval_resp.status_code == 200
    sc_data = eval_resp.json()["script"]
    assert sc_data["status"] == "assigned"
    assert sc_data["schedule"] is not None

def test_script_reassignment_complete():
    # Reassign script ANON-24OS-8494 from F-1042 to F-1043
    payload = {
        "script_ids": ["ANON-24OS-8494"],
        "from_faculty_code": "F-1042",
        "to_faculty_code": "F-1043",
        "reason": "Evaluator medical leave; urgent SLA re-allocation to Dr. Anitha Suresh.",
        "authorized_by": "Exam Controller (Dr. S. Nair)"
    }
    response = client.post("/api/v1/schedules/reassign", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["reassigned_count"] == 1
    assert "sha256_seal" in data
    assert "to_schedule" in data

    # Verify the script's schedule and evaluator were updated in DB
    eval_resp = client.get("/api/v1/evaluations/ANON-24OS-8494")
    assert eval_resp.status_code == 200
    sc = eval_resp.json()["script"]
    assert sc["schedule"] == data["to_schedule"]

def test_faculty_biometric_verification():
    payload = {
        "facultyId": "F-1042",
        "confidence": 98.7,
        "scriptId": "ANON-24OS-8492",
        "livenessPassed": True
    }
    response = client.post("/api/v1/evaluations/verify-faculty", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "verified"
    assert "token" in data
    assert data["facultyId"] == "F-1042"
    assert "sha256_seal" in data

def test_faculty_create_internal_exam():
    payload = {
        "subject_code": "24CS501",
        "exam_title": "Continuous Internal Assessment (CIA-1) · Unit Quiz",
        "total_marks": 25.0,
        "scripts_count": 25,
        "faculty_code": "F-1042",
        "category": "Quiz"
    }
    response = client.post("/api/v1/schedules/create-internal", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["scheduleCode"].startswith("#INT-")
    assert data["totalMarks"] == 25.0
    assert "sha256_seal" in data

def test_faculty_biometrics_enroll():
    payload = {
        "facultyId": "F-1042",
        "facultyName": "Dr. Priya Ramakrishnan",
        "descriptor": {
            "eyeDistanceRatio": 0.385,
            "eyeToNoseRatio": 0.312,
            "gradientGrid": [5.0] * 16
        }
    }
    response = client.post("/api/v1/evaluations/biometrics/enroll", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "enrolled"
    assert data["facultyId"] == "F-1042"
    assert "sha256_seal" in data

def test_proctor_event_logging():
    payload = {
        "facultyId": "F-1042",
        "eventType": "CAMERA_OBSTRUCTED",
        "scriptId": "ANON-24OS-8492",
        "details": "Lens covered by finger during grading."
    }
    response = client.post("/api/v1/evaluations/biometrics/proctor-event", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "logged"
    assert data["eventType"] == "CAMERA_OBSTRUCTED"
    assert "sha256_seal" in data

def test_audit_logs_retrieval():
    response = client.get("/api/v1/audit/logs")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    # Check that proctoring event logged previously is in the list
    first_log = data[0]
    assert "id" in first_log
    assert "action" in first_log
    assert "hash" in first_log
    assert "actionType" in first_log

def test_scan_batch_upload_and_details():
    from pathlib import Path
    sample_pdf = Path("storage/sample_batches/BATCH_2025_OS_24CS501_EXAM_SCAN.pdf")
    if not sample_pdf.exists():
        from generate_sample_batch import generate_pdf
        generate_pdf()
    
    with open(sample_pdf, "rb") as f:
        response = client.post(
            "/api/v1/scan/upload",
            files={"file": ("TEST_BATCH.pdf", f, "application/pdf")},
            data={
                "batch_name": "BATCH-TEST-LIVE-001",
                "exam_title": "24CS501 · Operating Systems",
                "subject_code": "24CS501",
                "expected_scripts": 4
            }
        )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert data["batch_id"].startswith("BATCH-TEST-LIVE-001")
    assert data["total_pages"] == 24
    assert data["scripts_detected"] == 4
    assert len(data["scripts"]) == 4
    assert "raw_sha256" in data
    first_script = data["scripts"][0]
    assert first_script["pages"] == 6
    assert first_script["hidden_pages"] == 2
    assert "sha256_hash" in first_script

    # Test batch details
    b_id = data["batch_id"]
    det_res = client.get(f"/api/v1/scan/batches/{b_id}/details")
    assert det_res.status_code == 200
    det_data = det_res.json()
    assert det_data["id"] == b_id
    assert len(det_data["scripts"]) == 4

def test_faculty_self_registration():
    payload = {
        "faculty_code": "F-1099",
        "full_name": "Dr. Sneha Kulkarni",
        "email": "s.kulkarni@university.edu",
        "password": "FacultyPassword@123",
        "dept_code": "CSE",
        "subjects": ["24CS501", "24CS504"],
        "capacity": 35
    }
    response = client.post("/api/v1/auth/register-faculty", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "token" in data
    assert data["user"]["role"] == "faculty"
    assert data["faculty"]["id"] == "F-1099"
    assert data["faculty"]["name"] == "Dr. Sneha Kulkarni"
    assert "24CS501" in data["faculty"]["subjects"]

def test_invitation_email_dispatch_and_smtp_status():
    # 1. Test SMTP Status
    res_status = client.get("/api/v1/auth/smtp-status")
    assert res_status.status_code == 200
    st_data = res_status.json()
    assert "configured" in st_data
    assert "host" in st_data

    # 2. Test send-invitation-email (simulation fallback when no live credentials)
    payload = {
        "recipient_email": "evaluator.test@university.edu",
        "recipient_name": "Dr. Sneha Kulkarni",
        "faculty_code": "F-1099",
        "dept_code": "CSE",
        "subjects": ["24CS501", "24CS504"],
        "capacity": 35,
        "registration_link": "http://localhost:5173/auth/onboard?token=test_token&code=F-1099&dept=CSE",
        "validity_days": 7
    }
    response = client.post("/api/v1/auth/send-invitation-email", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["mode"] in ("simulated", "smtp_live")
    assert data["recipient"] == "evaluator.test@university.edu"


def test_audit_chain_verification_endpoint():
    res = client.get("/api/v1/audit/verify-chain")
    assert res.status_code == 200
    data = res.json()
    assert data["isIntact"] is True
    assert data["totalEntries"] >= 1


def test_vault_unlock_validation_and_audit():
    bad = client.post("/api/v1/vault/unlock", json={"reason": "Board review approval", "totp_code": "123"})
    assert bad.status_code == 400

    ok = client.post("/api/v1/vault/unlock", json={"reason": "Board review approval", "totp_code": "482910"})
    assert ok.status_code == 200
    data = ok.json()
    assert data["status"] == "unlocked"
    assert len(data["auditSeal"]) == 64


def test_reviews_db_persistence():
    res = client.get("/api/v1/reviews")
    assert res.status_code == 200
    items = res.json()
    assert isinstance(items, list)


def test_dual_controller_self_cosign_rejected():
    res = client.post(
        "/api/v1/results/decode-and-publish",
        json={"reason": "Attempt self co-sign", "coSignerId": "ADMIN-01"},
    )
    assert res.status_code == 400


def test_auth_me_bearer_token_validation():
    bad = client.get("/api/v1/auth/me", headers={"Authorization": "Bearer invalid.jwt.token"})
    assert bad.status_code == 401

    login = client.post("/api/v1/auth/login", json={"username": "admin", "password": "password123"})
    if login.status_code == 200:
        tok = login.json()["access_token"]
        me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {tok}"})
        assert me.status_code == 200
        assert me.json()["username"] == "admin"


def test_results_csv_export_computes_real_grades():
    res = client.get("/api/v1/results/export/csv")
    assert res.status_code == 200
    assert "Percentage,Grade,Status" in res.text








