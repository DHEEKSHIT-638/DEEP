import os
import hashlib
from datetime import datetime, timezone, timedelta
from backend.app.core.database import SessionLocal, engine, Base
from backend.app.core.security import hash_password, encrypt_vault_payload
from backend.app.models.user import User, RoleEnum
from backend.app.models.academic import Department, Subject, FacultyProfile, ProtectedScriptMapping
from backend.app.models.exam import Examination, QuestionPaper, Section, Question
from backend.app.models.document import ScanBatch, Script, ScriptPage, ExceptionRecord
from backend.app.models.allocation import EvaluationSchedule
from backend.app.models.evaluation import Evaluation, EvaluationMark
from backend.app.models.audit import AuditLog

def seed():
    print("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # 1. Users
    users_data = [
        {"username": "admin", "full_name": "Dr. R. Balasubramanian", "email": "admin@university.edu", "role": RoleEnum.SUPER_ADMIN.value},
        {"username": "coord", "full_name": "A. Nair", "email": "coordinator@university.edu", "role": RoleEnum.COORDINATOR.value},
        {"username": "scanner", "full_name": "S. Kulkarni", "email": "scanner@university.edu", "role": RoleEnum.SCANNER.value},
        {"username": "faculty", "full_name": "Dr. Priya Ramakrishnan", "email": "priya.r@university.edu", "role": RoleEnum.FACULTY.value},
        {"username": "anitha", "full_name": "Prof. Anitha Suresh", "email": "anitha.s@university.edu", "role": RoleEnum.FACULTY.value},
        {"username": "rajesh", "full_name": "Prof. Rajesh Iyer", "email": "rajesh.i@university.edu", "role": RoleEnum.FACULTY.value},
        {"username": "ramesh", "full_name": "Dr. Ramesh K.", "email": "ramesh.k@university.edu", "role": RoleEnum.FACULTY.value},
        {"username": "reviewer", "full_name": "Dr. Meera Krishnan", "email": "meera.k@university.edu", "role": RoleEnum.REVIEWER.value},
        {"username": "auditor", "full_name": "R. Balasubramanian", "email": "auditor@university.edu", "role": RoleEnum.AUDITOR.value},
    ]
    for u in users_data:
        if not db.query(User).filter(User.username == u["username"]).first():
            user = User(
                username=u["username"],
                email=u["email"],
                full_name=u["full_name"],
                role=u["role"],
                hashed_password=hash_password("admin123")
            )
            db.add(user)
    db.commit()

    # 2. Departments
    depts = [
        {"code": "CSE", "name": "Computer Science & Engineering", "head": "Dr. R. Balasubramanian"},
        {"code": "ECE", "name": "Electronics & Communication", "head": "Dr. Sarita Rao"},
        {"code": "MECH", "name": "Mechanical Engineering", "head": "Dr. K. Vaidyanathan"},
        {"code": "MATH", "name": "Mathematics", "head": "Dr. Ananya Basu"},
    ]
    for d in depts:
        if not db.query(Department).filter(Department.code == d["code"]).first():
            db.add(Department(**d))
    db.commit()

    # 3. Subjects
    subjects = [
        {"code": "24CS501", "name": "Operating Systems", "dept_code": "CSE", "semester": 5, "credits": 4, "eligible_evaluators": 8, "tag": "OS"},
        {"code": "24CS502", "name": "Compiler Design", "dept_code": "CSE", "semester": 5, "credits": 4, "eligible_evaluators": 5, "tag": "CD"},
        {"code": "24CS503", "name": "Computer Networks", "dept_code": "CSE", "semester": 5, "credits": 3, "eligible_evaluators": 6, "tag": "CN"},
        {"code": "24CS504", "name": "Database Management Systems", "dept_code": "CSE", "semester": 5, "credits": 4, "eligible_evaluators": 7, "tag": "DBMS"},
        {"code": "24EC401", "name": "Digital Signal Processing", "dept_code": "ECE", "semester": 4, "credits": 4, "eligible_evaluators": 5, "tag": "DSP"},
        {"code": "24ME301", "name": "Thermodynamics", "dept_code": "MECH", "semester": 3, "credits": 3, "eligible_evaluators": 4, "tag": "THERMO"},
        {"code": "24MA201", "name": "Discrete Mathematics", "dept_code": "MATH", "semester": 2, "credits": 3, "eligible_evaluators": 6, "tag": "DM"},
    ]
    for s in subjects:
        if not db.query(Subject).filter(Subject.code == s["code"]).first():
            db.add(Subject(**s))
    db.commit()

    # 4. Faculty Profiles
    faculty_user = db.query(User).filter(User.username == "faculty").first()
    anitha_user = db.query(User).filter(User.username == "anitha").first()
    rajesh_user = db.query(User).filter(User.username == "rajesh").first()
    ramesh_user = db.query(User).filter(User.username == "ramesh").first()

    faculty_profiles = [
        {"faculty_code": "F-1042", "user_id": faculty_user.id if faculty_user else 1, "dept_code": "CSE", "subjects": ["24CS501", "24CS504"], "capacity": 40, "assigned_count": 25, "completed_count": 18, "avg_evaluation_time": "12m 40s", "completion_rate": 0.86, "availability": "Available"},
        {"faculty_code": "F-1043", "user_id": anitha_user.id if anitha_user else 2, "dept_code": "CSE", "subjects": ["24CS501", "24CS502"], "capacity": 35, "assigned_count": 0, "completed_count": 0, "avg_evaluation_time": "11m 30s", "completion_rate": 0.92, "availability": "Available"},
        {"faculty_code": "F-1044", "user_id": rajesh_user.id if rajesh_user else 3, "dept_code": "CSE", "subjects": ["24CS501", "24CS502"], "capacity": 30, "assigned_count": 22, "completed_count": 14, "avg_evaluation_time": "14m 10s", "completion_rate": 0.81, "availability": "Busy"},
        {"faculty_code": "F-1045", "user_id": ramesh_user.id if ramesh_user else 4, "dept_code": "CSE", "subjects": ["24CS504"], "capacity": 35, "assigned_count": 12, "completed_count": 8, "avg_evaluation_time": "13m 20s", "completion_rate": 0.88, "availability": "Available"},
    ]
    for fp in faculty_profiles:
        if not db.query(FacultyProfile).filter(FacultyProfile.faculty_code == fp["faculty_code"]).first():
            db.add(FacultyProfile(**fp))
    db.commit()

    # 5. Examination and Question Paper
    exam = db.query(Examination).first()
    if not exam:
        exam = Examination(
            title="End Semester Examination · Nov 2025",
            term="Odd Semester · AY 2025–26",
            exam_type="Regular",
            session="FN",
            status="Active"
        )
        db.add(exam)
        db.commit()

    qp = db.query(QuestionPaper).filter(QuestionPaper.subject_code == "24CS501").first()
    if not qp:
        qp = QuestionPaper(
            exam_id=exam.id,
            subject_code="24CS501",
            total_marks=70.0,
            duration="3 hours"
        )
        db.add(qp)
        db.flush()

        # Section A: MCQs (10 marks)
        sec_a = Section(question_paper_id=qp.id, section_code="A", name="Multiple Choice Questions", max_marks=10.0)
        db.add(sec_a)
        db.flush()

        mcq_prompts = [
            ("Q1", "Q.1", "Which scheduling algorithm can lead to starvation?", ["FCFS", "Round Robin", "Priority Scheduling", "SJF (non-preemptive)"], 2),
            ("Q2", "Q.2", "What is the purpose of a semaphore?", ["Process sync", "Memory allocation", "Disk formatting", "Network routing"], 0),
            ("Q3", "Q.3", "Which page replacement algorithm is provably optimal?", ["FIFO", "LRU", "OPT / Belady's Min", "Clock"], 2),
            ("Q4", "Q.4", "Deadlock cannot occur if which condition is prevented?", ["Mutual exclusion", "Hold and wait", "No preemption", "Any of these"], 3),
            ("Q5", "Q.5", "Which system call is used to create a new process in UNIX?", ["fork()", "exec()", "spawn()", "clone()"], 0),
            ("Q6", "Q.6", "The Belady's anomaly is associated with which algorithm?", ["FIFO", "LRU", "Optimal", "MFU"], 0),
            ("Q7", "Q.7", "Which type of scheduling is used in real-time OS?", ["Rate Monotonic", "Shortest Job First", "Lottery", "Fair Share"], 0),
            ("Q8", "Q.8", "Thrashing occurs due to?", ["High page fault rate", "High CPU burst", "I/O wait", "Memory leak"], 0),
            ("Q9", "Q.9", "What is a monitor in concurrent programming?", ["High level sync construct", "Display device", "Hardware register", "Thread pool"], 0),
            ("Q10", "Q.10", "RAID Level 1 refers to?", ["Mirroring", "Striping", "Parity", "Bit-interleaving"], 0),
        ]
        for qid, code, prompt, opts, ans in mcq_prompts:
            db.add(Question(
                id=qid, section_id=sec_a.id, question_code=code, prompt=prompt,
                max_marks=1.0, mark_step=1.0, question_type="MCQ", options=opts, answer_idx=ans,
                bloom="Understand", co="CO1"
            ))

        # Section B: Short Answer (20 marks)
        sec_b = Section(question_paper_id=qp.id, section_code="B", name="Short Answer Questions", max_marks=20.0)
        db.add(sec_b)
        db.flush()

        short_prompts = [
            ("Q11", "Q.11", "Explain the difference between preemptive and non-preemptive scheduling with an example.", 5.0, "Understand", "CO2"),
            ("Q12", "Q.12", "What are the four necessary conditions for a deadlock? Explain each briefly.", 5.0, "Understand", "CO3"),
            ("Q13", "Q.13", "Describe the working of the Banker's algorithm with a simple resource allocation example.", 5.0, "Apply", "CO3"),
            ("Q14", "Q.14", "Compare paging and segmentation. When would you prefer one over the other?", 5.0, "Analyze", "CO4"),
        ]
        for qid, code, prompt, max_m, blm, c in short_prompts:
            db.add(Question(
                id=qid, section_id=sec_b.id, question_code=code, prompt=prompt,
                max_marks=max_m, mark_step=0.5, question_type="Short Answer", bloom=blm, co=c
            ))

        # Section C: Long Answer (40 marks)
        sec_c = Section(question_paper_id=qp.id, section_code="C", name="Long Answer Questions", max_marks=40.0)
        db.add(sec_c)
        db.flush()

        long_prompts = [
            ("Q15", "Q.15", "Given a set of processes with arrival time and burst time as shown, compute average waiting time using SRTF (Shortest Remaining Time First). Draw the Gantt chart.", 10.0, "Apply", "CO2"),
            ("Q16", "Q.16", "Explain the Producer-Consumer problem. Provide a solution using semaphores, and show why a naive solution without semaphores fails.", 10.0, "Analyze", "CO3"),
            ("Q17", "Q.17", "A system uses demand paging. Given the reference string 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 and 3 frames, compare FIFO, LRU, and Optimal in terms of page faults.", 10.0, "Apply", "CO4"),
            ("Q18", "Q.18", "Describe the file system layout of a Unix-like OS: inodes, superblocks, and directory structure. Include a diagram.", 10.0, "Understand", "CO5"),
            ("Q19", "Q.19", "Discuss the differences between virtual memory management in a monolithic kernel vs. a microkernel design.", 5.0, "Evaluate", "CO5"),
            ("Q20", "Q.20", "Explain how modern SSDs impact I/O scheduling. Should traditional disk-scheduling algorithms be retained?", 5.0, "Evaluate", "CO5"),
        ]
        for qid, code, prompt, max_m, blm, c in long_prompts:
            db.add(Question(
                id=qid, section_id=sec_c.id, question_code=code, prompt=prompt,
                max_marks=max_m, mark_step=0.5, question_type="Long Answer", bloom=blm, co=c
            ))
        db.commit()

    # 6. Evaluation Schedules
    now = datetime.now(timezone.utc)
    schedules_data = [
        {
            "code": "#13979", "subject_code": "24CS501", "subject_name": "Operating Systems",
            "exam_title": "End Semester Examination · Nov 2025", "faculty_code": "F-1042",
            "faculty_name": "Dr. Priya Ramakrishnan", "cycle": "Primary", "exam_type": "Regular", "session": "FN",
            "assigned_count": 25, "completed_count": 18, "partial_count": 3, "pending_count": 4,
            "start_at": now - timedelta(days=5), "close_at": now + timedelta(days=1, hours=14),
            "countdown_ms": int((now + timedelta(days=1, hours=14) - now).total_seconds() * 1000),
            "status": "in-progress"
        },
        {
            "code": "#13984", "subject_code": "24CS502", "subject_name": "Compiler Design",
            "exam_title": "End Semester Examination · Nov 2025", "faculty_code": "F-1042",
            "faculty_name": "Dr. Priya Ramakrishnan", "cycle": "Primary", "exam_type": "Regular", "session": "AN",
            "assigned_count": 22, "completed_count": 22, "partial_count": 0, "pending_count": 0,
            "start_at": now - timedelta(days=4), "close_at": now + timedelta(days=5),
            "countdown_ms": int((now + timedelta(days=5) - now).total_seconds() * 1000),
            "status": "completed"
        },
        {
            "code": "#13990", "subject_code": "24CS504", "subject_name": "Database Management Systems",
            "exam_title": "End Semester Examination · Nov 2025", "faculty_code": "F-1042",
            "faculty_name": "Dr. Priya Ramakrishnan", "cycle": "Primary", "exam_type": "Regular", "session": "FN",
            "assigned_count": 30, "completed_count": 4, "partial_count": 2, "pending_count": 24,
            "start_at": now - timedelta(days=1), "close_at": now + timedelta(days=3, hours=6),
            "countdown_ms": int((now + timedelta(days=3, hours=6) - now).total_seconds() * 1000),
            "status": "in-progress"
        },
        {
            "code": "#13952", "subject_code": "24CS501", "subject_name": "Operating Systems",
            "exam_title": "End Semester Examination · Nov 2025", "faculty_code": "F-1042",
            "faculty_name": "Dr. Priya Ramakrishnan", "cycle": "Moderation", "exam_type": "Regular", "session": "FN",
            "assigned_count": 5, "completed_count": 3, "partial_count": 0, "pending_count": 2,
            "start_at": now - timedelta(days=2), "close_at": now + timedelta(days=6),
            "countdown_ms": int((now + timedelta(days=6) - now).total_seconds() * 1000),
            "status": "in-progress"
        },
    ]
    for sch in schedules_data:
        if not db.query(EvaluationSchedule).filter(EvaluationSchedule.code == sch["code"]).first():
            db.add(EvaluationSchedule(**sch))
    db.commit()

    # 7. Scan Batches
    batches_data = [
        {"id": "BATCH-2025-OS-014", "exam_title": "24CS501 · Operating Systems", "subject_code": "24CS501", "total_pages": 624, "scripts_detected": 26, "confidence": 0.97, "status": "released", "operator_name": "S. Kulkarni", "exception_count": 0, "stage": 6},
        {"id": "BATCH-2025-OS-015", "exam_title": "24CS501 · Operating Systems", "subject_code": "24CS501", "total_pages": 528, "scripts_detected": 22, "confidence": 0.94, "status": "validated", "operator_name": "S. Kulkarni", "exception_count": 1, "stage": 5},
        {"id": "BATCH-2025-CD-006", "exam_title": "24CS502 · Compiler Design", "subject_code": "24CS502", "total_pages": 388, "scripts_detected": 16, "confidence": 0.92, "status": "validated", "operator_name": "A. Deshpande", "exception_count": 2, "stage": 5},
        {"id": "BATCH-2025-DB-011", "exam_title": "24CS504 · DBMS", "subject_code": "24CS504", "total_pages": 720, "scripts_detected": 30, "confidence": 0.88, "status": "processing", "operator_name": "A. Deshpande", "exception_count": 0, "stage": 3},
        {"id": "BATCH-2025-DSP-004", "exam_title": "24EC401 · DSP", "subject_code": "24EC401", "total_pages": 342, "scripts_detected": 15, "confidence": 0.79, "status": "partial", "operator_name": "R. Menon", "exception_count": 4, "stage": 4},
        {"id": "BATCH-2025-TH-002", "exam_title": "24ME301 · Thermodynamics", "subject_code": "24ME301", "total_pages": 456, "scripts_detected": 19, "confidence": 0.65, "status": "failed", "operator_name": "R. Menon", "exception_count": 7, "stage": 2},
    ]
    for b in batches_data:
        if not db.query(ScanBatch).filter(ScanBatch.id == b["id"]).first():
            db.add(ScanBatch(**b))
    db.commit()

    # 8. Exceptions
    exceptions_data = [
        {"id": "EX-2249", "batch_id": "BATCH-2025-DSP-004", "page_range": "p.184–187", "reason": "Barcode not detected", "severity": "critical", "suggested_action": "Manual mapping to Script ID"},
        {"id": "EX-2250", "batch_id": "BATCH-2025-DSP-004", "page_range": "p.204", "reason": "Duplicate Script ID (ANON-24DSP-3312)", "severity": "critical", "suggested_action": "Reject duplicate, keep first-seen"},
        {"id": "EX-2251", "batch_id": "BATCH-2025-TH-002", "page_range": "p.15–22", "reason": "Unreadable scan · low DPI", "severity": "warning", "suggested_action": "Re-scan pages 15–22"},
        {"id": "EX-2252", "batch_id": "BATCH-2025-TH-002", "page_range": "p.88", "reason": "Missing page in sequence", "severity": "warning", "suggested_action": "Verify with physical script"},
        {"id": "EX-2253", "batch_id": "BATCH-2025-OS-015", "page_range": "p.312", "reason": "Identity page not auto-hidden", "severity": "critical", "suggested_action": "Manually mark and hide"},
    ]
    for ex in exceptions_data:
        if not db.query(ExceptionRecord).filter(ExceptionRecord.id == ex["id"]).first():
            db.add(ExceptionRecord(**ex))
    db.commit()

    # 9. Anonymous Scripts (Both assigned schedules and unallocated scan batches)
    scripts_data = [
        {"id": "ANON-24OS-8492", "schedule_code": "#13979", "subject_code": "24CS501", "total_pages": 24, "hidden_pages": 2, "quality_score": 0.96, "status": "completed", "cycle": "Primary", "current_score": 42.5, "max_score": 70.0, "active_time": "00:14:22", "corrected_count": 20, "sha256_hash": "a8f5f167f44f4964e6c998dee827110c0cb1f71295328905391e3e7f490333fa"},
        {"id": "ANON-24OS-8493", "schedule_code": "#13979", "subject_code": "24CS501", "total_pages": 22, "hidden_pages": 2, "quality_score": 0.94, "status": "partial",   "cycle": "Primary", "current_score": 28.0, "max_score": 70.0, "active_time": "00:08:45", "corrected_count": 12, "sha256_hash": "b2c9d3e8f11a45778899aabbccddeeff00112233445566778899aabbccddeeff"},
        {"id": "ANON-24OS-8494", "schedule_code": "#13979", "subject_code": "24CS501", "total_pages": 26, "hidden_pages": 2, "quality_score": 0.98, "status": "assigned",  "cycle": "Primary", "current_score": None, "max_score": 70.0, "active_time": "—",        "corrected_count": 0,  "sha256_hash": "c3d0e4f9022b56889900bbccddeeff00112233445566778899aabbccddeeff00"},
        {"id": "ANON-24OS-8495", "schedule_code": "#13979", "subject_code": "24CS501", "total_pages": 25, "hidden_pages": 2, "quality_score": 0.91, "status": "completed", "cycle": "Primary", "current_score": 55.0, "max_score": 70.0, "active_time": "00:12:10", "corrected_count": 20, "sha256_hash": "d4e1f50a133c6799aa11ccddee00112233445566778899aabbccddeeff001122"},
        {"id": "ANON-24OS-8496", "schedule_code": "#13979", "subject_code": "24CS501", "total_pages": 24, "hidden_pages": 2, "quality_score": 0.95, "status": "frozen",    "cycle": "Primary", "current_score": 61.0, "max_score": 70.0, "active_time": "00:11:33", "corrected_count": 20, "sha256_hash": "e5f2061b244d78aabb22ddee00112233445566778899aabbccddeeff00112233"},
        {"id": "ANON-24OS-8497", "schedule_code": "#13979", "subject_code": "24CS501", "total_pages": 22, "hidden_pages": 2, "quality_score": 0.89, "status": "under-review", "cycle": "Moderation", "current_score": 38.0, "max_score": 70.0, "active_time": "00:16:02", "corrected_count": 20, "sha256_hash": "f603172c355e89bbcc33ee00112233445566778899aabbccddeeff0011223344"},
        # Unallocated Scripts ready for Allocation Center distribution
        {"id": "ANON-24OS-8500", "schedule_code": None, "subject_code": "24CS501", "total_pages": 24, "hidden_pages": 2, "quality_score": 0.97, "status": "unallocated", "cycle": "Primary", "current_score": None, "max_score": 70.0, "active_time": "—", "corrected_count": 0, "sha256_hash": "11aa22bb33cc44dd55ee66ff77aa88bb99cc00dd11ee22ff33aa44bb55cc66dd"},
        {"id": "ANON-24OS-8501", "schedule_code": None, "subject_code": "24CS501", "total_pages": 26, "hidden_pages": 2, "quality_score": 0.93, "status": "unallocated", "cycle": "Primary", "current_score": None, "max_score": 70.0, "active_time": "—", "corrected_count": 0, "sha256_hash": "22bb33cc44dd55ee66ff77aa88bb99cc00dd11ee22ff33aa44bb55cc66dd77ee"},
        {"id": "ANON-24OS-8502", "schedule_code": None, "subject_code": "24CS501", "total_pages": 22, "hidden_pages": 2, "quality_score": 0.96, "status": "unallocated", "cycle": "Primary", "current_score": None, "max_score": 70.0, "active_time": "—", "corrected_count": 0, "sha256_hash": "33cc44dd55ee66ff77aa88bb99cc00dd11ee22ff33aa44bb55cc66dd77ee88ff"},
        {"id": "ANON-24OS-8503", "schedule_code": None, "subject_code": "24CS501", "total_pages": 25, "hidden_pages": 2, "quality_score": 0.94, "status": "unallocated", "cycle": "Primary", "current_score": None, "max_score": 70.0, "active_time": "—", "corrected_count": 0, "sha256_hash": "44dd55ee66ff77aa88bb99cc00dd11ee22ff33aa44bb55cc66dd77ee88ff99aa"},
        {"id": "ANON-24OS-8504", "schedule_code": None, "subject_code": "24CS501", "total_pages": 24, "hidden_pages": 2, "quality_score": 0.95, "status": "unallocated", "cycle": "Primary", "current_score": None, "max_score": 70.0, "active_time": "—", "corrected_count": 0, "sha256_hash": "55ee66ff77aa88bb99cc00dd11ee22ff33aa44bb55cc66dd77ee88ff99aa00bb"},
        {"id": "ANON-24OS-8505", "schedule_code": None, "subject_code": "24CS501", "total_pages": 28, "hidden_pages": 2, "quality_score": 0.91, "status": "unallocated", "cycle": "Primary", "current_score": None, "max_score": 70.0, "active_time": "—", "corrected_count": 0, "sha256_hash": "66ff77aa88bb99cc00dd11ee22ff33aa44bb55cc66dd77ee88ff99aa00bb11cc"},
    ]
    for sc in scripts_data:
        existing = db.query(Script).filter(Script.id == sc["id"]).first()
        if not existing:
            db.add(Script(**sc))
        else:
            for k, v in sc.items():
                setattr(existing, k, v)
    db.commit()

    # 9b. Seed Evaluations for assigned scripts
    faculty_user = db.query(User).filter(User.username == "faculty").first()
    faculty_uid = faculty_user.id if faculty_user else 1
    eval_seeds = [
        {"schedule_code": "#13979", "script_id": "ANON-24OS-8492", "evaluator_id": faculty_uid, "status": "completed", "total_score": 42.5, "max_score": 70.0, "corrected_count": 20, "active_time_sec": 862},
        {"schedule_code": "#13979", "script_id": "ANON-24OS-8493", "evaluator_id": faculty_uid, "status": "partial",   "total_score": 28.0, "max_score": 70.0, "corrected_count": 12, "active_time_sec": 525},
        {"schedule_code": "#13979", "script_id": "ANON-24OS-8494", "evaluator_id": faculty_uid, "status": "assigned",  "total_score": 0.0,  "max_score": 70.0, "corrected_count": 0,  "active_time_sec": 0},
        {"schedule_code": "#13979", "script_id": "ANON-24OS-8495", "evaluator_id": faculty_uid, "status": "completed", "total_score": 55.0, "max_score": 70.0, "corrected_count": 20, "active_time_sec": 730},
        {"schedule_code": "#13979", "script_id": "ANON-24OS-8496", "evaluator_id": faculty_uid, "status": "frozen",    "total_score": 61.0, "max_score": 70.0, "corrected_count": 20, "active_time_sec": 693},
        {"schedule_code": "#13979", "script_id": "ANON-24OS-8497", "evaluator_id": faculty_uid, "status": "under-review", "total_score": 38.0, "max_score": 70.0, "corrected_count": 20, "active_time_sec": 962},
    ]
    for ev in eval_seeds:
        if not db.query(Evaluation).filter(Evaluation.script_id == ev["script_id"]).first():
            db.add(Evaluation(**ev))
    db.commit()

    # 10. Vault Mappings (AES-GCM Encrypted)
    mappings_data = [
        {"script_id": "ANON-24OS-8492", "roll_no": "CS22B1042", "name": "Rahul Chandrasekaran", "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8493", "roll_no": "CS22B1043", "name": "Anjali Deshmukh",       "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8494", "roll_no": "CS22B1044", "name": "Vishnu Prakash",        "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8495", "roll_no": "CS22B1045", "name": "Sneha Nagarajan",       "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8496", "roll_no": "CS22B1046", "name": "Karthik Balasundaram",  "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8497", "roll_no": "CS22B1047", "name": "Nithya Raghavan",       "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8500", "roll_no": "CS22B1048", "name": "Arun Kumar",            "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8501", "roll_no": "CS22B1049", "name": "Divya Narayanan",       "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8502", "roll_no": "CS22B1050", "name": "Harish Venkatesh",      "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8503", "roll_no": "CS22B1051", "name": "Lavanya Sundaram",      "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8504", "roll_no": "CS22B1052", "name": "Manoj Prabhakar",       "subject_code": "24CS501"},
        {"script_id": "ANON-24OS-8505", "roll_no": "CS22B1053", "name": "Pooja Hegde",            "subject_code": "24CS501"},
    ]
    for m in mappings_data:
        if not db.query(ProtectedScriptMapping).filter(ProtectedScriptMapping.script_id == m["script_id"]).first():
            rec = ProtectedScriptMapping(
                script_id=m["script_id"],
                encrypted_roll_no=encrypt_vault_payload(m["roll_no"]),
                encrypted_student_name=encrypt_vault_payload(m["name"]),
                subject_code=m["subject_code"],
                is_approved=True,
                audit_notes="Imported by ADMIN-01 · AES-GCM Encrypted"
            )
            db.add(rec)
    db.commit()

    # 11. Initial Audit Log
    if db.query(AuditLog).count() == 0:
        seal = AuditLog.compute_seal("System", "SYSTEM_INITIALIZED", "Database", "genesis", "now")
        log = AuditLog(
            actor_name="System",
            actor_role="admin",
            action="SYSTEM_INITIALIZED",
            entity_type="Database",
            entity_id="init",
            reason="Anseris examination database initialized with cryptographic vault and audit seals",
            sha256_seal=seal
        )
        db.add(log)
        db.commit()

    db.close()
    print("Database successfully seeded with Anseris realistic university records!")

if __name__ == "__main__":
    seed()
