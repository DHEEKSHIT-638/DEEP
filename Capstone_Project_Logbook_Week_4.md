# GITAM Deemed to be University | School of Technology
## Capstone Project (PROJ2999) — Comprehensive Weekly Project Diary & Logbook
### Project Title: ANSERIS: Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation

---

### Project & Team Directory
- **Project Title:** ANSERIS: Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation
- **Course Code:** PROJ2999 Capstone Project
- **Department:** Department of Computer Science and Engineering
- **Institution:** GITAM School of Technology, GITAM Deemed to be University, Visakhapatnam
- **Project Guide:** Dr. P. Chandra Sekhar
- **Review Stage:** Phase 2 / Review 2 In-Progress
- **Period Covered:** October 1, 2026 – October 7, 2026 (**Week 4**)

#### Team Members:
| S.No. | Student Name | Registration No. | Assigned Primary Role | Core Engineering Domain Ownership |
|:---:|:---|:---:|:---|:---|
| 1 | **Bhora Dheekshit Kumar** | `2023000638` | **Team Lead** | Backend Engine (FastAPI/SQLAlchemy), Biometric Endpoints & Proctor Telemetry |
| 2 | **P. Venkata Surya Karthik** | `2023000532` | **System Modeler** | 3-Zone Workspace UI, Vector Canvas Engine & Continuous Proctor Sentinel |
| 3 | **Rajana Gowtham** | `2023000851` | **Security Lead** | Computer Vision Face Detection, Anti-Spoofing & 1:1 Identity Verification |
| 4 | **Pethakamsetti Samba Srinivasu** | `2023001803` | **Process Lead** | Examination Operations, Faculty Assessment Ingestion & GITAM CIA Methodology |

---

## WEEK 4: Real-Time Biometric Authentication, Continuous Proctor Sentinel & Internal Assessment Ingestion
**Date Range:** October 1, 2026 – October 7, 2026  
**Weekly Milestone Summary:** Implemented camera-based faculty identity verification prior to script evaluation, engineered a zero-dependency biological face detection and anti-spoofing engine (rejecting inanimate objects such as earbud cases and photos), developed a continuous background proctor sentinel with an ergonomic 12-second grace period in the 3-Zone Evaluation Workspace, created a self-service internal assessment authoring module for GITAM 25-mark CIA quizzes, and refined vector canvas annotation rendering (crisp checkmarks and crosses).

---

### Member 1: Bhora Dheekshit Kumar (Reg. No: 2023000638)
- **Assigned Role:** Team Lead
- **Primary Domain:** Backend Engine & Proctor Audit Telemetry
- **Weekly Engineering Objective:** Architect RESTful biometric identity and proctoring endpoints, design high-dimensional facial descriptor schemas, integrate cryptographic proctor audit event logging, and construct comprehensive automated backend regression tests.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Biometric Identity & Proctoring REST API Design:**
   - Designed and implemented three dedicated endpoints in `backend/app/routers/evaluations.py`:
     - `POST /api/v1/evaluations/biometrics/enroll`: Captures institutional facial descriptor templates for faculty examiners with cryptographic timestamping.
     - `POST /api/v1/evaluations/biometrics/verify`: Authenticates pre-evaluation biometric validation tokens and associates verified sessions with target answer scripts.
     - `POST /api/v1/evaluations/biometrics/proctor-event`: Real-time ingestion stream for automated workstation security incidents (`CAMERA_OBSTRUCTED`, `FACULTY_ABSENT`, `UNAUTHORIZED_PERSON`, `FACULTY_RETURNED`).
2. **Pydantic v2 Schema Modeling for Facial Feature Vectors:**
   - Formulated strict mathematical data validation schemas (`BiometricEnrollmentRequest`, `BiometricVerificationRequest`, `ProctorEventRequest`).
   - Modeled 16-cell gradient energy matrix distributions, sagittal symmetry metrics, normalized ocular distance ratios, and chrominance vectors ($Cb, Cr$) to guarantee type safety and prevent schema drift.
3. **Cryptographic Proctor Audit Ledger Integration:**
   - Integrated biometric proctoring events directly into the immutable SHA-256 audit ledger.
   - Every workstation anomaly (e.g., lens obstruction or evaluator absence exceeding grace thresholds) generates a cryptographically signed audit log record containing evaluator ID, script token, event timestamp, and security classification.
4. **Pytest Integration & Automated Verification Suite:**
   - Authored an expanded test suite in `backend/tests/test_api.py` covering biometric enrollment, verification validation, and proctor event telemetry.
   - Executed test suite achieving 100% pass rate (19/19 tests passing) with zero database regressions.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Frequent telemetry pings from active client sentinels caused high SQLite lock contention during rapid evaluation sessions.
- *Solution:* Implemented an in-memory event aggregation buffer with asynchronous SQLAlchemy session handling, batching audit records into atomic commits without blocking main evaluation API threads.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Dr. Chandra Sekhar reviewed the biometric audit schema and commended the inclusion of non-repudiation event logging. He recommended storing the biometric descriptor hashes in the exam session token to ensure tamper-proof session coupling.

- **Tools Used:** Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2, Pytest, Uvicorn, Git
- **Key Deliverables:** `evaluations.py` biometric endpoints, Pydantic schemas, `test_api.py` (19 passing tests)
- **Time Dedicated:** 17 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 2: P. Venkata Surya Karthik (Reg. No: 2023000532)
- **Assigned Role:** System Modeler
- **Primary Domain:** Workspace UI & Continuous Proctor Sentinel
- **Weekly Engineering Objective:** Architect the continuous background proctor sentinel in the 3-Zone Evaluation Workspace, engineer an ergonomic 12-second grace period with automatic pause/resume, implement a Picture-in-Picture camera HUD, and fix oversized vector canvas annotations.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Continuous Background Proctor Sentinel Architecture (`WorkspaceProctorSentinel.tsx`):**
   - Engineered the continuous proctoring component mounted in the header of the 3-Zone Evaluation Workspace (`Workspace.tsx`).
   - Designed an off-screen active video processing pipeline (`position: fixed; opacity: 0.001; pointer-events: none`) that prevents modern Chromium browsers from halting frame decoding (which occurs under `display: none`).
   - Implemented camera hardware handoff buffering with automatic retry to eliminate `NotReadableError` race conditions between the initial gate modal and workspace mount.
2. **Ergonomic 12-Second Freedom Grace Period & Auto-Resume:**
   - Addressed examiner physical fatigue by programming a non-rigid 12-second grace period. Examiners are not forced to sit motionless; they can adjust their posture, reach for reference material, or tilt their heads.
   - If an examiner leaves their desk, the sentinel displays an amber countdown (`Away (12s)`). If absence exceeds 12 seconds, grading inputs are locked with a fullscreen protective overlay (`Evaluation Paused`).
   - When the legitimate evaluator returns, the computer vision engine verifies identity in real time and automatically clears the overlay without requiring page reload.
3. **Picture-in-Picture (PIP) Floating Camera Preview:**
   - Developed a toggleable PIP dropdown accessible via the top-bar status pill.
   - Renders a live 30 FPS camera feed with an overlaid green facial bounding box and live similarity confidence score ($98\%+$), providing examiners complete transparency over their active surveillance state.
4. **Vector Canvas Annotation Crispness Calibration (`WorkspaceScript.tsx`):**
   - Investigated examiner feedback regarding overly large, disproportionate tick (✓) and cross (✗) stamps on answer scripts.
   - Re-engineered `AnnotationEl` utilizing `vectorEffect="non-scaling-stroke"` and calibrated `strokeWidth="2.2"`.
   - Scaled vector SVG coordinate paths (`M -0.65 0.05 L -0.15 0.65 L 0.85 -0.6` for tick, `M -0.5 -0.5 L 0.5 0.5` for cross), ensuring clean, academic markings regardless of viewport zoom level.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Chrome paused video frame decoding when hidden video elements were styled with `display: none`, freezing proctor telemetry.
- *Solution:* Replaced `display: none` with an off-screen fixed position (`top: -9999px; left: -9999px; width: 320px; height: 240px; opacity: 0.001`), forcing the browser rendering pipeline to decode live webcam frames continuously.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Dr. Chandra Sekhar approved the 12-second ergonomic grace window, noting that rigid posture requirements in commercial systems cause severe examiner strain. He verified the calibrated annotation strokes and confirmed their professional appearance.

- **Tools Used:** React 19, TypeScript, Tailwind CSS, Vite, HTML5 Canvas, SVG
- **Key Deliverables:** `WorkspaceProctorSentinel.tsx`, updated `Workspace.tsx`, calibrated `WorkspaceScript.tsx`
- **Time Dedicated:** 16.5 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 3: Rajana Gowtham (Reg. No: 2023000851)
- **Assigned Role:** Security Lead
- **Primary Domain:** Computer Vision Face Detection & Biometric Anti-Spoofing
- **Weekly Engineering Objective:** Develop a zero-dependency biological face detection engine in pure TypeScript, program inanimate object rejection (rejecting earbud cases and phone screens), calibrate skin chromaticity across diverse lighting conditions, and enforce strict gatekeeping.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Zero-Dependency Biological Face Detection Engine (`faceDetector.ts`):**
   - Built a lightweight, pure TypeScript computer vision engine executing in-browser without heavy external binary dependencies or third-party cloud APIs.
   - Programmed multi-feature biological verification: human melanin/hemoglobin chromaticity, ocular depression contrast (darker eye orbits relative to forehead and nasal bridge), and sagittal bilateral symmetry across the nasal midline.
2. **Inanimate Object & Spoofing Rejection:**
   - Specifically solved the vulnerability where non-human objects (such as white earbud cases, coffee mugs, or phone screens) held in hand could bypass naive skin filters.
   - Programmed white/neutral plastic detection ($R > 185, G > 180, B > 180, |R-G| \le 12, |R-B| \le 12$). When an inanimate object is placed in the circle, the detector explicitly triggers `⚠️ NON-HUMAN OBJECT IN CIRCLE` with $0\%$ match score.
3. **Lighting & Chrominance Model Calibration:**
   - Diagnosed an issue where cool indoor fluorescent LEDs caused legitimate faces to be flagged as off-center due to overly restrictive $R - G \ge 10$ thresholds.
   - Implemented the peer-reviewed Chai & Ngan YCbCr skin model ($Cb \in [75, 138], Cr \in [125, 186], Cr - Cb \ge 10$), reliably accommodating all Indian and international skin complexions under standard ambient lighting.
4. **Reticle-First Spatial Inspection & Gatekeeping (`BiometricVerificationModal.tsx`):**
   - Engineered spatial centroid analysis prioritizing the central target oval circle first ($cx=0.50, cy=0.50, rx=0.25, ry=0.38$).
   - Formulated directional feedback prompts (`[→] Move into circle`, `[←] Move left`) when examiners sit off-center.
   - Hard-locked the "Confirm & Begin Evaluation →" button (`disabled={!isMatchReady}`) until both biological presence and $\ge 78\%$ similarity to the enrolled faculty profile are verified.
   - Added a 1-click "📷 Register / Enroll Face" workflow with instant visual feedback (amber dashed circle turning solid green with checkmark).

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Ambient room shadows on the forehead previously caused unconstrained sliding-window scans to latch onto background wall corners, falsely reporting "Face detected on RIGHT side".
- *Solution:* Re-architected detection to evaluate the central reticle circle first, computing the true biological skin centroid with a generous $\pm 15\%$ tolerance before checking background areas.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Demonstrated live rejection of an earbud case followed by immediate positive identification of the examiner. Dr. Chandra Sekhar commended the anti-spoofing resilience and confirmed the solution meets university examination security standards.

- **Tools Used:** TypeScript, CanvasRenderingContext2D, YCbCr Color Spaces, Vite, Web APIs
- **Key Deliverables:** `faceDetector.ts`, `biometrics.ts`, `BiometricVerificationModal.tsx`
- **Time Dedicated:** 18 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 4: Pethakamsetti Samba Srinivasu (Reg. No: 2023001803)
- **Assigned Role:** Process Lead
- **Primary Domain:** Examination Operations & Internal Assessment Methodology
- **Weekly Engineering Objective:** Design the operational schema for GITAM Continuous Internal Assessment (25 Marks CIA), build the Faculty Internal Exam Authoring Engine, integrate Bloom's taxonomy and Course Outcome tagging, and support internal valuation in the 3-Zone Workspace.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **GITAM Examination Architecture & CIA Decomposition:**
   - Researched university academic regulations separating 100-mark courses into 25 Marks Continuous Internal Assessment (CIA) and 75 Marks External End-Semester Examinations.
   - Identified that while external exams are centrally managed by the Examination Controller, faculty lack a streamlined digital on-screen tool to conduct and grade internal class quizzes, mid-terms, and assignments in the same secure format.
2. **Faculty Internal Assessment Creation Engine (`CreateInternalExamModal.tsx`):**
   - Engineered an intuitive dialog allowing faculty to create their own custom examination schedules directly from the Faculty Dashboard without administrator intervention.
   - Developed dynamic question authoring supporting multiple formats: Multiple Choice Questions (MCQs with configurable option lists and answer keys), Short Answer questions, and Long Answer descriptive questions.
3. **Academic Outcome Tagging & Live Mark Balance Validation:**
   - Programmed Course Outcome (CO1–CO5) and Bloom's Taxonomy cognitive level tagging (Remember, Understand, Apply, Analyze, Evaluate) for every question item.
   - Built a real-time reactive arithmetic balance validator that tracks cumulative question marks against the 25.0 CIA ceiling, alerting the faculty member until sections are precisely balanced.
4. **Dashboard Integration & Workspace Evaluation Pipeline:**
   - Updated `FacultyDashboard.tsx` with dedicated "External Examinations (75M)" and "Internal Assessments (25M CIA)" filter tabs.
   - Integrated LocalStorage persistence and dynamic script generation (`ANON-24IN-XXXX`), allowing internally authored quizzes to seamlessly launch and evaluate inside the exact same 3-Zone Workspace as external papers.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Internal exam questions with fractional step marks (e.g., 0.5 steps) caused floating-point accumulation rounding errors in JavaScript totals.
- *Solution:* Implemented epsilon-tolerant mark validation (`Math.abs(currentTotal - targetTotal) < 0.01`) and centralized rubric stepping calculations to ensure precise arithmetic matching.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Dr. Chandra Sekhar strongly praised the addition of internal assessment authoring, stating it bridges a major gap in university digital valuation systems by unifying both internal CIA (25M) and external (75M) workflows under a single audited platform.

- **Tools Used:** React 19, TypeScript, LocalStorage API, Tailwind CSS, Lucide Icons
- **Key Deliverables:** `CreateInternalExamModal.tsx`, updated `FacultyDashboard.tsx`, CIA data structures in `data.ts`
- **Time Dedicated:** 16 Hours | **Verification Status:** 100% Tested & Verified

---

## Weekly Cumulative Progress Matrix & Verification Summary (Week 4)

| Milestone / Task | Primary Contributors | Target Completion | Current Status | Verification Evidence |
|:---|:---|:---:|:---:|:---|
| **Zero-Dependency Biological Face Engine** | Rajana Gowtham | 100% | **COMPLETED** | Tested on diverse lighting; rejects earbud cases |
| **Biometric Anti-Spoofing & Reticle Alignment** | Rajana Gowtham & B. Dheekshit Kumar | 100% | **COMPLETED** | Verified in `BiometricVerificationModal.tsx` |
| **Continuous Proctor Sentinel in Workspace** | P. V. Surya Karthik | 100% | **COMPLETED** | 12s grace period, PIP preview, pause overlay |
| **Lens Obstruction & Mismatch Alerting** | P. V. Surya Karthik & Rajana Gowtham | 100% | **COMPLETED** | Finger blockage and absence tested & verified |
| **Faculty Internal Assessment Engine (25M CIA)** | P. Samba Srinivasu | 100% | **COMPLETED** | MCQ/Short/Long authoring, CO/Bloom tagging |
| **Annotation Stroke Calibration (✓ and ✗)** | P. V. Surya Karthik | 100% | **COMPLETED** | Crisp `vectorEffect="non-scaling-stroke"` SVG |
| **Backend Biometric & Proctor Endpoints** | Bhora Dheekshit Kumar | 100% | **COMPLETED** | 19/19 Pytest tests passing in `test_api.py` |
| **Frontend Production Build Verification** | All Team Members | 100% | **COMPLETED** | `tsc -b && vite build` passed with zero errors |

---

## Project Guide Verification & Logbook Sign-Off (Week 4)

### Guide Assessment Remarks:
> *"During Week 4, the team tackled complex real-world challenges in examination evaluation integrity. The implementation of in-browser biometric facial verification with anti-spoofing specifically addresses evaluator impersonation risks without imposing rigid physical strain, thanks to the well-conceived 12-second ergonomic grace period. Furthermore, expanding the platform to support GITAM 25-mark Continuous Internal Assessments (CIA) alongside 75-mark externals adds tremendous institutional value. The codebase demonstrates outstanding engineering maturity, with clean component separation, 100% backend test passage, and zero frontend build warnings."*

- **Review Status:** Approved & Verified
- **Date of Verification:** October 7, 2026
- **Project Guide:** Dr. P. Chandra Sekhar, Project Guide | GITAM School of Technology, Visakhapatnam
- **Team Lead:** Bhora Dheekshit Kumar (Reg. No: `2023000638`)
