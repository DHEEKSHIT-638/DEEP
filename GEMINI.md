# Anseris — Digital Examination Evaluation Platform
## Engineering, Security & Architectural Specification

Anseris is an enterprise-grade digital examination evaluation platform with secure script allocation, anonymous evaluation workflows, cryptographic auditability, and academic analytics.

---

### Core Architecture & Capabilities

1. **Security & Identity Vault**:
   - **Anonymity by Design**: Student identities are permanently separated from evaluator interfaces. Scripts are referenced solely by opaque tokens (`ANON-24OS-XXXX`).
   - **AES-256-GCM Cryptographic Vault**: Student roll numbers and barcode mappings are encrypted at rest with PBKDF2-derived keys and authenticated GCM tags.
   - **Dual-Controller De-anonymization Ceremony**: De-anonymization requires formal justification, two-factor authenticator validation, and dual-sign-off from two Exam Controllers.
   - **Cryptographic Audit Log**: Every evaluation event, mark entry, lock, and unlock generates an immutable audit record with SHA-256 cryptographic chain seals.

2. **Faculty 3-Zone Evaluation Workspace**:
   - **Zone 1: Document & Question Navigator**: Interactive thumbnail strip, page flags, question jump index, and overall script progress.
   - **Zone 2: Canvas Vector Annotation Engine**: Pen, highlighter, red tick (✓), red cross (✗), and sticky note annotation tools directly overlaying scanned student answer scripts.
   - **Zone 3: Structured Scoring Panel**: Per-question marking with 0.5-step steppers, automatic rubric validation (preventing over-marking), standard comment chips, draft autosave telemetry, and pre-submit review validation.

3. **Batch Ingestion Pipeline**:
   - Automated PDF splitting with `pypdf`.
   - Barcode detection and association.
   - Automatic identity cover page suppression (pages 1–2).
   - Dedicated exception queue for handling scan anomalies, unreadable pages, and duplicate IDs with manual operator resolution.

4. **Moderation & Review Engine**:
   - Automatic delta alert triggering when evaluator variance $|E_1 - E_2| > 15\%$.
   - 3-pane moderator comparative review (Evaluator 1 marks, script with annotations, moderator revision override).
   - Permanent justification tracking for all score reconciliations.

5. **Operational & Academic Analytics**:
   - Cohort score distributions (bell curves, mean, median, standard deviation, skewness).
   - Question-level difficulty analysis (<40% hard, 40–80% medium, >80% easy).
   - Evaluator consistency radar and velocity throughput sparklines.

---

### Technology Stack (100% Free & Open-Source)

- **Backend**: Python 3.13, FastAPI, SQLAlchemy 2.0 (SQLite WAL mode for zero-setup local development, PostgreSQL ready), PyPDF, Cryptography (AES-256-GCM), PyJWT.
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS / Custom Design System (`styles.css`), Lucide SVG icons.
- **Fonts**: Google Fonts (`Geist`, `Geist Mono`, `Newsreader`, `Kalam`).

---

### Running the System Locally

#### 1. Backend Setup & Startup
```powershell
# In project root:
# (Ensure dependencies: pip install fastapi uvicorn sqlalchemy pypdf cryptography pyjwt pytest)

# Seed database with realistic university examination data:
python -m backend.seed

# Run backend tests:
python -m pytest backend/tests/test_api.py

# Start FastAPI server on port 8000:
uvicorn backend.app.main:app --reload --port 8000
```
FastAPI documentation will be available at: `http://localhost:8000/docs`.

#### 2. Frontend Setup & Startup
```powershell
# In frontend/ directory:
cd frontend

# Install dependencies (if not already installed):
npm install

# Run Vite dev server:
npm run dev
```
Access the application in your browser at: `http://localhost:5173`.

---

### User Roles & Quick Navigation

Use the "Signed in as" dropdown in the sidebar to switch between university operational personas:
1. **Admin / Exam Controller (`admin`)**: Control Center, Scan Center, Allocation Center, Evaluation Console, Protected Identity Vault, Result Publication Ceremony, Analytics.
2. **Faculty / Evaluator (`faculty`)**: My Schedules, continue evaluation, full-screen 3-Zone Workspace.
3. **Reviewer / Moderator (`reviewer`)**: Review Queue, delta alerts, 3-pane comparative reconciliation.
4. **Scanner Operator (`scanner`)**: Batch upload, 6-stage ingestion pipeline, exception queue.
5. **Evaluation Coordinator (`coord`)**: Workload matrix, 5 allocation strategies.
6. **Auditor (`auditor`)**: Read-only oversight, cryptographic audit ledger.
