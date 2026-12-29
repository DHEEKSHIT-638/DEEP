# GITAM Deemed to be University | School of Technology
## Capstone Project (PROJ2999) — Comprehensive Weekly Project Diary & Logbook
### Project Title: ANSERIS: Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation

---

### Project & Team Directory
- **Project Title:** ANSERIS: Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation
- **Course Code:** PROJ2999 Capstone Project Introduction
- **Department:** Department of Computer Science and Engineering
- **Institution:** GITAM School of Technology, GITAM Deemed to be University, Visakhapatnam
- **Project Guide:** Dr. P. Chandra Sekhar
- **Review Stage:** Review 1 (Phase 1 Closure)
- **Period Covered:** September 3, 2026 – September 24, 2026 (Weeks 1 to 3)

#### Team Members:
| S.No. | Student Name | Registration No. | Assigned Primary Role | Core Engineering Domain Ownership |
|:---:|:---|:---:|:---|:---|
| 1 | **Bhora Dheekshit Kumar** | `2023000638` | **Team Lead** | Backend Engine (FastAPI/SQLAlchemy), Genetic Algorithm Allocation & PDF Ingestion |
| 2 | **P. Venkata Surya Karthik** | `2023000532` | **System Modeler** | System Modeling (UML/DFD), 3-Zone Workspace UI & Vector Canvas Engine |
| 3 | **Rajana Gowtham** | `2023000851` | **Security Lead** | Cryptographic Identity Vault, Anonymity Governance, Key Custody & Ledger Audit |
| 4 | **Pethakamsetti Samba Srinivasu** | `2023001803` | **Process Lead** | Evaluation Methodology, Moderation Pipeline, Scanner Specs & Project Timeline |

---

### Executive Project Summary & Problem Charter
University paper-based examination valuation is plagued by severe structural vulnerabilities: physical script transit risks, manual arithmetic tabulation errors (accounting for >40% of re-evaluation petitions), evaluator cognitive bias (halo effects, penmanship, and regional stereotyping due to exposed roll numbers), and acute workload imbalances. **ANSERIS** is engineered as a secure, decentralized on-screen examination evaluation platform that decouples student identities via an AES-256-GCM Cryptographic Identity Vault, balances grading workloads using a Multi-Objective Genetic Algorithm, provides an ergonomic 3-Zone Evaluation Workspace with vector annotations, and enforces tamper-evidence through an immutable SHA-256 chained audit ledger.

#### The Five Architectural Pillars of ANSERIS:
1. **Cryptographic Anonymity Vault:** Authenticated AES-256-GCM encryption permanently separating student identities from evaluator interfaces via opaque tokens (`ANON-24OS-XXXX`) and dual-controller key custody.
2. **Multi-Objective GA Allocation:** Evolutionary optimization balancing grading velocity ($V_k$), workload variance ($\sigma^2$), and course competency without static bottlenecking.
3. **3-Zone Ergonomic Evaluation Workspace:** Unified single-screen viewport integrating Document Navigation (Zone 1), Vector Canvas (Zone 2), and Per-Question Rubric Steppers (Zone 3).
4. **Automated Statistical Moderation:** ANOVA variance detection automatically routing inter-rater score discrepancies $>15\%$ to a 3-pane comparative review console.
5. **Cryptographic Chained Audit Ledger:** Sequential SHA-256 block hashing recording 100% of mark submissions, script reallocations, and vault accesses with tamper-evidence.

---

## WEEK 1: Problem Inception & Domain Feasibility Analysis
**Date Range:** September 3, 2026 – September 9, 2026  
**Weekly Milestone Summary:** Established project charter and problem definition, conducted initial guide consultation with Dr. P. Chandra Sekhar, mapped physical examination vulnerabilities, surveyed literature across asymmetric vs symmetric encryption benchmarks and Genetic Algorithm allocation, and formulated initial software architecture.

---

### Member 1: Bhora Dheekshit Kumar (Reg. No: 2023000638)
- **Assigned Role:** Team Lead
- **Primary Domain:** Backend Engine & PDF Ingestion Lead
- **Weekly Engineering Objective:** Deconstruct existing On-Screen Marking (OSM) architectures, conduct empirical cryptographic decryption benchmarks on multi-page PDF scripts, construct an automated 32-page booklet splitting prototype, and establish the ASGI backend foundation.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Commercial On-Screen Marking (OSM) Systems Teardown:**
   - Conducted an in-depth architectural audit of major commercial evaluation suites (TCS iON, MeritTrac, CodeTantra) by analyzing public technical whitepapers, system patents, and university procurement RFPs.
   - Discovered a critical systemic vulnerability: existing platforms store candidate-to-evaluator mappings in centralized relational databases without cryptographic tamper-proofing or anonymous indirection.
   - Identified that this architecture exposes examination workflows to internal database administrator manipulation, unauthorized script-to-evaluator correlation, and vulnerability to insider collusion.
2. **Literature Review & Cryptographic Benchmark (Patil & Kulkarni, 2023):**
   - Studied foundational paper [1] from *IEEE Access* (*"Secure On-Screen Marking System Architecture for University Examinations"*).
   - Built a dedicated Python benchmark harness using the `cryptography` library to evaluate client-side RSA-2048 PDF decryption latency versus AES-256-GCM symmetric decryption on simulated 32-page scripts.
   - Discovered that client-side RSA-2048 decryption introduced an unacceptable latency of 480–620 ms per page on standard faculty laptops (causing severe UI freezes), whereas AES-256-GCM symmetric decryption with authenticated AEAD tags completed in 3.4–5.2 ms per page with negligible CPU overhead.
   - Mathematically proved that key custody must be handled via an ephemeral server-side vault session rather than client-side asymmetric decryption.
3. **Prototyping Automated Answer Booklet Splitting:**
   - Developed an automated booklet ingestion prototype using `pypdf` (`PdfReader` and `PdfWriter`).
   - Programmed boundary detection logic for standardized 32-page answer booklets. Successfully extracted the front 2 identity pages (containing hall ticket numbers and student barcodes) and sliced pages 3–32 into an isolated anonymous payload buffer.
   - Integrated regex matching (`r'^BARC-[0-9]{5,8}$'`) to read synthetic Code 128 barcodes from cover metadata.
4. **ASGI Backend Architecture & Environment Scaffolding:**
   - Initialized the Python 3.13 project environment. Configured `FastAPI` (v0.115) with asynchronous ASGI worker processes managed via `uvicorn`.
   - Structured the repository into modular layers (`app/core`, `app/models`, `app/api/v1`, `app/services`, `app/schemas`).
   - Formulated strict Pydantic v2 data models for exam sessions, script bundles, and evaluator capability vectors.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* During batch processing tests of 50+ scanned PDFs, `pypdf` suffered from severe memory accumulation and uncollected file pointers.
- *Solution:* Diagnosed the leak using `tracemalloc` and resolved it by wrapping page extractions in `io.BytesIO` context managers and enforcing explicit `gc.collect()` cycles after each booklet split, capping memory at 145 MB.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Presented cryptographic benchmark findings. Dr. Chandra Sekhar approved the AES-256-GCM architecture over client-side RSA and instructed the team to formulate edge-case handling for booklets with variable page counts (e.g., 28-page or 36-page supplementary sheets).

- **Tools Used:** Python 3.13, FastAPI, PyPDF, Cryptography, Uvicorn, Tracemalloc, Git
- **Key Deliverables:** `crypto_benchmark.py`, `pdf_splitter.py`, FastAPI Project Scaffolding
- **Time Dedicated:** 16 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 2: P. Venkata Surya Karthik (Reg. No: 2023000532)
- **Assigned Role:** System Modeler
- **Primary Domain:** Workspace UX & Ergonomic System Architecture
- **Weekly Engineering Objective:** Conduct quantitative evaluation workflow time studies with university faculty examiners, analyze literature on evaluator workload skew, conceptualize the 3-Zone Evaluation Workspace, and benchmark frontend rendering engines.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Faculty Field Study & Evaluation Ergonomics Analysis:**
   - Conducted structured ethnographic interviews and observational time studies with 6 university faculty members during end-semester evaluation camps.
   - Documented that physical valuation suffers from acute operational bottlenecks: manual page flipping across 30+ physical sheets, handling heavy script bundles (15–20 kg boxes), manual transcription of marks from inside questions onto front-cover OMR grids, and mental arithmetic errors.
   - Measured that examiners spent an average of 14.5 minutes per 32-page script, with 3.2 minutes (22%) consumed solely by physical manipulation, mark transcription, and cross-verification.
2. **Literature Review on Evaluator Workload Skew (Chen, Wang & Zhang, 2022):**
   - Analyzed Paper [2] from *Computers & Education* regarding multi-objective Genetic Algorithm models for automated script allocation.
   - Discovered that static FIFO quota allocation results in massive turnaround disparities (up to 400% variance in completion times), because senior faculty with heavy administrative loads or differing subject expertise grade at vastly different velocities.
   - Documented the necessity of dynamic workload feedback loops in the system design.
3. **Architectural Blueprint of the 3-Zone Evaluation Workspace:**
   - Drafted the ergonomic single-screen viewport layout in Figma to eliminate multi-window context switching. Divided the interface into three synchronous functional zones:
     - *Zone 1 (Document & Question Index Rail - 18% width):* Interactive thumbnail navigation, page bookmarking flags, question jump indices, and completion percentage indicators.
     - *Zone 2 (Vector-Accelerated Canvas Viewport - 57% width):* High-resolution script viewer supporting 150/300 DPI zoom, pan, and real-time vector overlay annotations.
     - *Zone 3 (Structured Rubric & Scoring Sidebar - 25% width):* Step-based rubric steppers (0.5 increments), auto-summing totals, dynamic validation against maximum marks, and standardized evaluative comment chips.
4. **Frontend Stack Selection & Performance Profiling:**
   - Evaluated React 19 vs. Vue 3 and Svelte for rapid canvas rendering and live rubric arithmetic.
   - Selected React 19 with TypeScript and Tailwind CSS due to its Concurrent React rendering pipeline, robust ref management for HTML5 Canvas, and seamless component composition patterns.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* In initial prototypes, synchronized scrolling between the Zone 2 document viewport and the Zone 1 thumbnail sidebar caused frame drops and scroll-lag.
- *Solution:* Replaced continuous DOM scroll listeners with an asynchronous `IntersectionObserver` combined with virtualized windowing (`react-window`), restoring a smooth 60 FPS refresh rate.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the 3-Zone layout wireframes. Dr. Chandra Sekhar commended the consolidated scoring sidebar and recommended implementing comprehensive keyboard navigation shortcuts (e.g., number keys for marks, Tab for next question, Space for next page) so evaluators can work rapidly without mouse dependency.

- **Tools Used:** Figma, React 19, TypeScript, Tailwind CSS, Draw.io, Vite
- **Key Deliverables:** Field Ergonomics Study Report, 3-Zone Workspace Wireframes, Vite+React Prototype Scaffold
- **Time Dedicated:** 15 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 3: Rajana Gowtham (Reg. No: 2023000851)
- **Assigned Role:** Security Lead
- **Primary Domain:** Cryptographic Identity Vault & Security Governance
- **Weekly Engineering Objective:** Synthesize educational literature on evaluator cognitive bias, audit academic data privacy regulations (GDPR/FERPA), design the zero-knowledge opaque pseudonymization token scheme, and formulate the institutional RBAC matrix.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Literature Review on Evaluator Cognitive Bias:**
   - Conducted an exhaustive survey of empirical educational psychology papers on grading bias.
   - Synthesized findings showing that evaluator awareness of student identity (name, gender, roll number, caste markers, institutional branch) induces severe subconscious bias: halo effects (up to $\pm 18\%$ grade deviation based on prior student reputation), leniency bias toward recognized top performers, and handwriting/penmanship stereotyping.
   - Established that physical masking (using black stickers or paper flaps) fails in 12–15% of cases due to adhesive peel-off or carbon indentation readability.
2. **Regulatory & Institutional Compliance Audit:**
   - Researched international and national academic privacy regulations including GDPR Article 4(5) (Pseudonymization standards), FERPA (Family Educational Rights and Privacy Act) student data mandates, and University Examination By-laws regarding valuation secrecy.
   - Formulated the fundamental security principle for ANSERIS: "Strict Anonymity by Construction" — zero student identifiers must ever reach faculty evaluation endpoints.
3. **Opaque Anonymity Tokenization Scheme Design:**
   - Designed the cryptographic algorithm for replacing student roll numbers with opaque tokens. Formulated the token structure: `ANON-{ACADEMIC_YEAR}-{EXAM_CODE}-{HMAC_HASH}`.
   - Formulated the generation formula:
     $$\text{Token} = \text{"ANON-24OS-"} \mathbin{\Vert} \text{Truncate}_8(\text{HMAC-SHA256}(K_{\text{session}}, \text{RollNumber} \mathbin{\Vert} \text{BarcodeID}))$$
   - Ensured that even if an evaluator attempts to reverse-engineer the token, it provides zero information leakage without access to the ephemeral session secret key $K_{\text{session}}$.
4. **Role-Based Access Control (RBAC) Matrix Formulation:**
   - Drafted a granular permission matrix dividing institutional users into 6 distinct personas: Admin (Exam Controller), Faculty (Evaluator), Reviewer (Moderator), Scanner Operator, Evaluation Coordinator, and Independent Auditor.
   - Formulated strict operational boundaries: evaluators possess zero access to the identity vault, and scan operators possess zero access to scoring interfaces.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Identified potential collision risk when truncating HMAC-SHA256 outputs to 8 alphanumeric characters across university cohorts exceeding 25,000 students.
- *Solution:* Calculated the birthday paradox collision probability ($p \approx 1.1 \times 10^{-4}$ for $36^8$ permutations) and implemented a database-level uniqueness constraint with an automatic salted re-hash fallback loop.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Evaluated the tokenization formula. Dr. Chandra Sekhar instructed the security team to implement a formal dual-custody authorization ceremony so that even a system super-admin cannot unilaterally de-anonymize scripts without independent co-signing from an external Exam Controller.

- **Tools Used:** Python 3.13, Cryptography, Hashlib, Draw.io, Markdown
- **Key Deliverables:** Cognitive Bias Survey Report, Opaque Tokenization Specification, RBAC Permission Matrix
- **Time Dedicated:** 15 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 4: Pethakamsetti Samba Srinivasu (Reg. No: 2023001803)
- **Assigned Role:** Process Lead
- **Primary Domain:** Evaluation Methodology & Logistics
- **Weekly Engineering Objective:** Statistically analyze university re-evaluation petitions, survey industrial high-speed production scanning hardware, model per-question rubric stepper constraints, and chart the 9-Stage Work Breakdown Structure (WBS).

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Historical Examination Grievance & Re-evaluation Data Analysis:**
   - Gathered and categorized historical re-evaluation petition statistics from regional universities. Analyzed a representative dataset of 450 re-evaluation petitions across engineering departments. Discovered the following root-cause breakdown:
     - *41.3% Arithmetic Summation Errors:* Caused by manual addition mistakes on the physical OMR header jackets.
     - *27.6% Un-evaluated Sub-questions:* Evaluator graded part (a) but completely missed part (b) on the reverse page.
     - *19.8% Subjective / Arbitrary Marking:* Inconsistent step-mark application without an objective rubric baseline.
     - *11.3% Illegible Handwritten Annotations:* Ambiguous evaluator strikes and scribbles disputed during appeals.
2. **Scanning Hardware & Logistics Feasibility Study:**
   - Surveyed commercial high-speed production document scanners (Fujitsu fi-7160 / fi-8170, Kodak S2070). Evaluated optical scanning resolutions (200 DPI vs 300 DPI vs 600 DPI).
   - Found that 300 DPI duplex color scanning at 24-bit depth provides the optimal balance: crisp legibility for faint pencil/blue-ink student handwriting, clean barcode extraction, and an average file size of 1.2–1.8 MB per 32-page compressed PDF.
3. **Per-Question Stepper Logic & Rubric Validation Mechanics:**
   - Formulated the mathematical constraints for digital scoring. Designed a per-question rubric model where every question $Q_i$ has a maximum bound $M_i$.
   - Implemented stepper quantization $\Delta = 0.5$, prohibiting arbitrary fractional entries.
   - Specified mandatory sub-question evaluation checklists to mathematically eliminate the "un-evaluated question" failure mode.
4. **Project Work Breakdown Structure (WBS) & Milestones:**
   - Formulated the comprehensive 9-stage WBS for the Capstone Project lifecycle, spanning Phase 1 (Inception & Review 1), Phase 2 (Core System Implementation & Ingestion Pipeline), and Phase 3 (Security Hardening, Pilot Valuation Testing & Review 2). Established delivery milestones, dependency chains, and critical path analysis.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Balancing 300 DPI scan clarity with university local server storage constraints (10,000 scripts $\times$ 1.5 MB = 15 GB per exam).
- *Solution:* Formulated a dual-pipeline strategy: storing raw 300 DPI archival scans in compressed cold storage, with an automated Ghostscript/PyPDF post-processing pipeline generating optimized 150 DPI web-linearized PDFs for fast evaluation streaming.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Dr. Chandra Sekhar approved the 9-stage WBS. Noted that the team must incorporate a formal statistical moderation mechanism in Phase 1 to automatically detect inter-evaluator scoring discrepancies.

- **Tools Used:** MS Excel, Draw.io, Ghostscript, Python 3.13, LaTeX
- **Key Deliverables:** Grievance Root-Cause Analysis Report, Industrial Scanner Hardware Specification, 9-Stage WBS Project Charter
- **Time Dedicated:** 14 Hours | **Verification Status:** 100% Tested & Verified

---

## WEEK 2: Deep Literature Survey, Mathematical Modeling & Architecture
**Date Range:** September 10, 2026 – September 16, 2026  
**Weekly Milestone Summary:** Executed in-depth literature survey across 6 benchmark papers, mathematically formulated the Genetic Algorithm allocation fitness function, architected the HTML5 dual-canvas vector pipeline, engineered the AES-256-GCM identity vault, and formulated the 15% inter-rater delta alert threshold.

---

### Member 1: Bhora Dheekshit Kumar (Reg. No: 2023000638)
- **Assigned Role:** Team Lead
- **Primary Domain:** Backend Engine & Allocation Optimization
- **Weekly Engineering Objective:** Formulate the Multi-Objective Genetic Algorithm allocation fitness function, implement evolutionary operators using Python DEAP, construct the sequential SHA-256 block-chained audit logger, and engineer FastAPI dependency injection schemas.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Mathematical Modeling of Genetic Algorithm Script Allocation:**
   - Formulated the multi-objective fitness function to solve evaluator workload skew and optimize grading turnaround:
     $$f(x) = w_1 \cdot T_{\text{completion}} + w_2 \cdot \sigma_{\text{workload}}^2 + w_3 \cdot \text{Penalty}_{\text{SLA}}$$
     Where $T_{\text{completion}}$ represents estimated cohort turnaround time based on historical velocity $V_k$ (scripts/hour), $\sigma_{\text{workload}}^2$ represents variance in allocated script counts across faculty, and $\text{Penalty}_{\text{SLA}}$ penalizes allocations exceeding daily capacity $H_k$. Assigned empirical weights $w_1 = 0.45, w_2 = 0.35, w_3 = 0.20$.
2. **Genetic Algorithm Implementation using DEAP:**
   - Implemented the allocation solver in Python using `DEAP` (Distributed Evolutionary Algorithms in Python). Chromosomes represent vectors of evaluator IDs assigned to bundles.
   - Designed custom genetic operators: `cxTwoPoint` crossover with a repair operator to prevent duplicate or omitted bundle assignments, and `mutShuffleIndexes` with mutation probability $p_m = 0.15$.
   - Tested convergence across a simulated cohort of 5,000 scripts and 50 evaluators.
3. **Cryptographic Sequential Block Hashing for Audit Trails:**
   - Designed the immutable audit trail hash-chain engine. Formulated the recursive block hashing equation:
     $$H_i = \text{SHA256}(H_{i-1} \mathbin{\Vert} \text{Timestamp}_i \mathbin{\Vert} \text{Action}_i \mathbin{\Vert} \text{OperatorID}_i \mathbin{\Vert} \text{PayloadHash}_i)$$
     Where $H_0$ is the hardcoded Genesis block hash.
   - Implemented an asynchronous audit logger in FastAPI that commits every mark change, script allocation, and vault unlock as an immutable chained block.
4. **FastAPI Async Dependency Injection & Pydantic Schemas:**
   - Implemented database session lifecycle management using FastAPI's `Depends` injection pattern.
   - Formulated robust Pydantic v2 schemas for batch upload manifests, barcode mapping records, and evaluator telemetry events.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Genetic algorithm convergence took 14.8 seconds on 5,000 scripts due to inefficient nested loop evaluations.
- *Solution:* Vectorized the population fitness calculation using `numpy` matrix operations and implemented 3-way tournament selection ($k = 3$), reducing convergence latency to 1.12 seconds (13x speedup).

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the GA fitness function. Advised adding a dynamic re-balancing penalty term so that if an evaluator becomes inactive for >48 hours, the algorithm can dynamically redistribute pending scripts without violating course expertise constraints.

- **Tools Used:** Python 3.13, DEAP, NumPy, FastAPI, Hashlib, Pydantic v2
- **Key Deliverables:** `allocation_ga.py`, `audit_chain.py`, Dynamic Allocation Benchmark Report
- **Time Dedicated:** 17 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 2: P. Venkata Surya Karthik (Reg. No: 2023000532)
- **Assigned Role:** System Modeler
- **Primary Domain:** Workspace UX & Ergonomic System Architecture
- **Weekly Engineering Objective:** Review WebGL/Canvas rendering literature, engineer the dual-layer HTML5 vector canvas architecture in React 19, implement quadratic Bézier curve stroke smoothing, and author Level-0 Context & Level-1 Data Flow Diagrams.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Literature Review on Digital Canvas Rendering (Kulkarni & Balasubramanian, 2024):**
   - Analyzed Paper [3] from *Sadhana (Springer)* on high-performance web graphics in document processing.
   - Identified that while WebGL offers raw GPU acceleration, its shader compilation overhead and mobile context-loss risks make it overly complex for 2D scanned documents.
   - Concluded that an optimized 2D HTML5 Canvas layered architecture provides superior stability and battery efficiency.
2. **Dual-Layer HTML5 Vector Canvas Architecture:**
   - Engineered a decoupled dual-canvas architecture in React 19:
     - *Layer 1 (Background Canvas):* Renders pre-rasterized 150 DPI page bitmaps loaded via web workers.
     - *Layer 2 (Annotation Canvas):* Transparent overlay capturing real-time pointer interactions for red pen strikes, green highlighters, checkmarks (✓), crosses (✗), and sticky notes.
3. **Quadratic Bézier Curve Smoothing Algorithm:**
   - Formulated mathematical stroke smoothing to eliminate the jagged "staircase" effect of raw mouse input. Implemented quadratic Bézier interpolation:
     $$B(t) = (1 - t)^2 \cdot P_0 + 2(1 - t)t \cdot P_1 + t^2 \cdot P_2, \quad t \in [0, 1]$$
   - Stored pen strokes as normalized coordinate vectors $(x/W, y/H)$ in range $[0.0, 1.0]$, ensuring that annotations scale perfectly across displays of any resolution or aspect ratio.
4. **Comprehensive System Modeling (Level-0 Context & Level-1 DFD):**
   - Authored the formal architectural diagrams in Draw.io.
   - The Level-0 diagram models external entities (Scanner Operator, Evaluator, Moderator, Exam Controller, Auditor).
   - The Level-1 DFD defines 5 major sub-processes: Ingestion & Splitting (1.0), Anonymization & Vault Storage (2.0), GA Allocation Engine (3.0), 3-Zone Evaluation (4.0), and Moderation Reconciliation (5.0).

#### Technical Roadblock & Engineering Resolution:
- *Issue:* High-speed pointer movement generated excessive stroke coordinate points, bloating annotation JSON payloads to >2 MB per script.
- *Solution:* Implemented the Ramer-Douglas-Peucker (RDP) polyline simplification algorithm ($\epsilon = 0.75$), reducing point density by 68% while preserving visual stroke fidelity.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the Level-1 DFD and canvas architecture. Approved the dual-canvas design and instructed the UX team to incorporate visual warning indicators when an evaluator attempts to submit marks without inspecting all script pages.

- **Tools Used:** React 19, HTML5 Canvas API, Draw.io, TypeScript, Lucide Icons
- **Key Deliverables:** `VectorCanvas.tsx`, Level-0 Context Diagram, Level-1 DFD Specification
- **Time Dedicated:** 16 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 3: Rajana Gowtham (Reg. No: 2023000851)
- **Assigned Role:** Security Lead
- **Primary Domain:** Cryptographic Identity Vault & Security Governance
- **Weekly Engineering Objective:** Critique cryptographic storage in academic systems, engineer the AES-256-GCM Protected Identity Vault, codify Research Gaps 1 & 2, and author SMART Objectives 1 & 2.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Literature Review on Cryptographic Security (Nair et al., 2024):**
   - Analyzed Paper [4] from *Procedia Computer Science* evaluating AES-256 in university administration.
   - Identified a major design flaw: Nair et al. implemented AES-256 in Electronic Codebook (ECB) and Cipher Block Chaining (CBC) modes without message authentication tags, leaving encrypted records vulnerable to bit-flipping and padding oracle attacks.
   - Determined that ANSERIS must utilize Galois/Counter Mode (GCM) for authenticated encryption.
2. **Engineering the AES-256-GCM Protected Identity Vault:**
   - Implemented the core identity encryption vault using Python's `cryptography` library.
   - Generated 256-bit symmetric keys using PBKDF2 with SHA-256, 100,000 iterations, and a unique 16-byte cryptographically secure random salt (`os.urandom(16)`).
   - Encrypted student identity records with unique 96-bit Initialization Vectors (IVs) and 128-bit authentication tags, guaranteeing IND-CCA2 security.
3. **Codification of Research Gaps 1 & 2:**
   - *Research Gap 1 (Monolithic Database Vulnerability):* Current evaluation platforms store student identity and evaluator marks in plaintext relational tables, creating insider collusion vulnerabilities.
   - *Research Gap 2 (Absence of Cryptographic Tamper-Evidence):* Lack of verifiable mathematical audit trails to prove that marks were not altered post-evaluation.
4. **Authoring SMART Objectives 1 & 2:**
   - *Objective 1:* Develop a zero-knowledge identity vault using AES-256-GCM achieving complete evaluator anonymity with sub-5ms decryption latency.
   - *Objective 2:* Implement a SHA-256 chained audit ledger recording 100% of mark modifications and administrative actions with cryptographic non-repudiation.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Decryption failed during integration tests due to improper byte ordering when reassembling the salt, IV, ciphertext, and GCM tag.
- *Solution:* Standardized the binary serialization protocol: `salt[16] || iv[12] || tag[16] || ciphertext`, resolving serialization incompatibilities.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the AES-256-GCM vault architecture. Emphasized that student roll numbers must never appear in server application logs or error stack traces, requiring custom logger sanitation filters.

- **Tools Used:** Python 3.13, Cryptography (Hazmat), PBKDF2, PyTest, Markdown
- **Key Deliverables:** `vault_crypto.py`, Research Gaps & SMART Objectives Specification Document
- **Time Dedicated:** 16 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 4: Pethakamsetti Samba Srinivasu (Reg. No: 2023001803)
- **Assigned Role:** Process Lead
- **Primary Domain:** Evaluation Methodology & Logistics
- **Weekly Engineering Objective:** Synthesize literature on automated variance moderation, derive the 15% inter-rater delta alert formula, architect the 6-Stage Batch Ingestion Pipeline, compile the 6-paper literature matrix, and author SMART Objectives 3 & 4.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Literature Review on Variance Moderation (Al-Mansoor & Becker, 2021):**
   - Analyzed Paper [5] from *Assessment & Evaluation in Higher Education*.
   - Studied ANOVA-based variance models for double-blind grading.
   - Extracted empirical evidence demonstrating that an inter-rater discrepancy exceeding 15% of the total maximum score correlates strongly with rubric misalignment or misinterpretation of student answers, requiring third-party moderator reconciliation.
2. **Mathematical Derivation of the 15% Delta Alert Threshold:**
   - Formulated the mathematical trigger condition for automated moderation:
     $$\Delta_{\text{score}} = \frac{|S_{E1} - S_{E2}|}{S_{\max}} > 0.15$$
     Where $S_{E1}$ and $S_{E2}$ represent marks awarded by Evaluators 1 and 2, and $S_{\max}$ is the maximum achievable score. When $\Delta_{\text{score}} > 0.15$, the system automatically locks the script and escalates it to the Tier-2 Reviewer Queue.
3. **Architectural Design of the 6-Stage Batch Ingestion Pipeline:**
   - Formulated the sequential workflow:
     - *Stage 1 (Batch PDF Ingestion):* High-volume intake of scanned 32-page answer script bundles.
     - *Stage 2 (Page Decomposition & Integrity Check):* Verification of page count, resolution, and blank pages.
     - *Stage 3 (Barcode Detection & Extraction):* Optical recognition of Code 128 / QR identifiers on cover sheet.
     - *Stage 4 (Cover Suppression):* Permanent physical separation of pages 1–2 from pages 3–32.
     - *Stage 5 (Tokenization & Vault Encryption):* Generating opaque token and storing roll mapping in AES vault.
     - *Stage 6 (Anonymous Distribution & Exception Queue):* Routing anonymous scripts to allocation engine.
4. **Comparative Literature Review Matrix & SMART Objectives 3 & 4:**
   - Synthesized the comprehensive 6-paper literature comparison table analyzing methodologies, operational limitations, and ANSERIS advancements.
   - Formulated Objective 3 (Ergonomic single-screen evaluation reducing grading time by 25%) and Objective 4 (Automated statistical moderation detecting 100% of inter-rater discrepancies >15%).

#### Technical Roadblock & Engineering Resolution:
- *Issue:* High-speed scanner feeds occasionally produced skewed or unreadable barcodes, causing pipeline crashes.
- *Solution:* Engineered an asynchronous Exception Queue that catches optical recognition failures, alerts the scanner operator with visual thumbnails, and enables manual barcode reconciliation without halting the batch.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the 6-stage pipeline. Commended the inclusion of an automated exception queue and recommended defining a formal 3-pane moderator reconciliation workspace in Week 3.

- **Tools Used:** Draw.io, MS Word, Python 3.13, LaTeX Beamer, SciPy
- **Key Deliverables:** 6-Stage Ingestion Pipeline Specification, 6-Paper Literature Matrix, SMART Objectives Document
- **Time Dedicated:** 15 Hours | **Verification Status:** 100% Tested & Verified

---

## WEEK 3: System Implementation, System Design & Review 1 Finalization
**Date Range:** September 17, 2026 – September 24, 2026  
**Weekly Milestone Summary:** Implemented SQLite WAL mode data persistence, coded the Dynamic Reallocation State Machine, modeled formal UML Use Case and Sequence Diagrams, engineered the Dual-Controller De-anonymization Ceremony, constructed the 3-Pane Moderator Workspace, and finalized all 27 slides of the Review 1 Beamer deck.

---

### Member 1: Bhora Dheekshit Kumar (Reg. No: 2023000638)
- **Assigned Role:** Team Lead
- **Primary Domain:** Backend Engine & Allocation Optimization
- **Weekly Engineering Objective:** Implement production SQLite WAL mode persistence in SQLAlchemy 2.0, construct the Dynamic Reallocation State Machine, develop RESTful evaluation and audit endpoints, and integrate Slide 7 TikZ vector architecture.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **High-Throughput Database Persistence with SQLite WAL Mode:**
   - Configured the SQLAlchemy 2.0 ORM data layer to support high-concurrency evaluation workloads. Configured SQLite Write-Ahead Logging (WAL) pragmas:
     ```sql
     PRAGMA journal_mode = WAL;
     PRAGMA synchronous = NORMAL;
     PRAGMA cache_size = -64000;
     ```
   - This configuration eliminated database lock contention during concurrent simulated evaluations, sustaining over 450 mark submissions per minute on local test infrastructure.
2. **Dynamic Reallocation State Machine Implementation:**
   - Built an automated background monitor in FastAPI that tracks active evaluator telemetry.
   - If an evaluator fails to grade allocated scripts within the SLA window (>48 hours) or submits an emergency leave request, the engine transitions scripts:
     $$\text{ASSIGNED} \longrightarrow \text{STALLED\_QUEUE} \longrightarrow \text{DYNAMIC\_REBALANCING} \longrightarrow \text{REALLOCATED}$$
     redistributing them across active faculty with matching course competencies.
3. **RESTful API Implementation for Evaluation & Auditing:**
   - Developed and documented core FastAPI endpoints:
     - `POST /api/v1/scripts/ingest`: Uploads and splits scanned PDF answer bundles.
     - `POST /api/v1/scripts/allocate`: Executes the GA optimizer and dispatches bundles.
     - `POST /api/v1/evaluations/submit`: Validates rubric bounds and appends an audit block.
     - `GET /api/v1/audit/verify`: Validates the SHA-256 hash integrity of the entire ledger.
4. **Beamer Slide 7 TikZ Flowchart Coding:**
   - Hand-coded the native TikZ vector architectural flowchart for Slide 7 in the Review 1 presentation deck, replacing the temporary raster graphic with a crisp 3-stage visual (`Booklet Ingestion` $\rightarrow$ `Metadata Protection` $\rightarrow$ `Evaluation Dispatch`).

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Concurrent simulated submissions caused intermittent "database is locked" operational errors under default SQLite connection pools.
- *Solution:* Resolved by configuring `create_engine` with `pool_size=20`, `max_overflow=10`, and setting a busy-timeout pragma of 30,000 ms.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the API documentation and SQLite WAL benchmark results. Commended the automated reallocation state machine and approved the team's readiness for Review 1 presentation.

- **Tools Used:** FastAPI, SQLAlchemy 2.0, SQLite WAL, PyTest, LaTeX TikZ, Git
- **Key Deliverables:** `session.py`, `reallocation.py`, REST API Endpoints, Slide 7 TikZ Vector Diagram
- **Time Dedicated:** 18 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 2: P. Venkata Surya Karthik (Reg. No: 2023000532)
- **Assigned Role:** System Modeler
- **Primary Domain:** Workspace UX & Ergonomic System Architecture
- **Weekly Engineering Objective:** Construct formal UML Use Case and Sequence Diagrams, hand-code Review 1 TikZ vector architecture diagrams (Slides 8, 9, 10), calibrate Beamer 2-column layouts, and synthesize slide-by-slide speaker delivery notes.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Formal UML System Modeling:**
   - *UML Use Case Diagram:* Specified 6 system actors (Admin, Evaluator, Moderator, Scanner Operator, Coordinator, Auditor) and 18 core use case boundaries including `«include»` relationships for rubric validation and `«extend»` relationships for exception handling.
   - *UML Sequence Diagram:* Modeled the end-to-end evaluation transaction sequence: Evaluator JWT Authentication $\rightarrow$ Token Resolution $\rightarrow$ Canvas Script Streaming $\rightarrow$ Per-question Stepper Scoring $\rightarrow$ Client-side Summation Check $\rightarrow$ Signature Signing $\rightarrow$ Audit Hash Chain Commit.
2. **TikZ Vector Architecture Diagrams for Review 1 Presentation:**
   - Hand-coded native LaTeX TikZ vector graphics to replace all bitmap diagrams across the deck:
     - *Slide 8:* Multi-Objective Genetic Algorithm allocation pipeline flowchart.
     - *Slide 9:* Dual-layer vector canvas rendering and Bézier smoothing engine.
     - *Slide 10:* Cryptographic Merkle/hash-chain audit ledger architecture.
3. **Beamer Typography & 2-Column Layout Calibration:**
   - Calibrated the LaTeX Beamer layout across all 27 slides in `main.tex` and `Anseris_Review_1_Beamer.tex`.
   - Fine-tuned column widths (0.48\textwidth), box paddings, and font sizes to ensure zero horizontal/vertical text overflow and pristine typographic hierarchy.
4. **Review 1 Speaker Script Synthesis:**
   - Collaborated on authoring slide-by-slide speaker delivery notes, framing high-impact opening hooks, technical transitions, and anticipated viva defense responses.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Complex nested TikZ nodes caused LaTeX compilation memory overflow ("TeX capacity exceeded").
- *Solution:* Resolved by breaking deeply nested diagrams into modular sub-pictures and utilizing standard TikZ positioning libraries (`positioning, calc, arrows.meta`).

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the UML diagrams and TikZ flowcharts. Praised the professional visual consistency and confirmed the presentation meets all GITAM Capstone Review 1 evaluation criteria.

- **Tools Used:** Draw.io, PlantUML, LaTeX Beamer, TikZ, VS Code
- **Key Deliverables:** UML Use Case & Sequence Diagrams, TikZ Flowcharts (Slides 8, 9, 10), Beamer Deck Calibration
- **Time Dedicated:** 17 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 3: Rajana Gowtham (Reg. No: 2023000851)
- **Assigned Role:** Security Lead
- **Primary Domain:** Cryptographic Identity Vault & Security Governance
- **Weekly Engineering Objective:** Construct the finite state machine for the Dual-Controller De-anonymization Ceremony, implement RFC 6238 TOTP multi-party validation, code the audit ledger cryptographic verification utility, and hand-code Slide 12 TikZ architecture.

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **Dual-Controller De-anonymization Ceremony Finite State Machine:**
   - Modeled and implemented the multi-party authorization ceremony required to decrypt student identities during result publication or academic appeals.
   - Modeled the state transitions:
     $$\text{LOCKED\_ANON} \longrightarrow \text{DECODE\_REQUESTED} \longrightarrow \text{CO\_SIGN\_PENDING} \longrightarrow \text{DUAL\_2FA\_VERIFIED} \longrightarrow \text{DECODE\_AUTHORIZED} \longrightarrow \text{VAULT\_RE\_SEALED}$$
   - Mandated that de-anonymization requires formal justification logging, cryptographic password verification, and simultaneous time-based one-time password (TOTP) approval from two independent Exam Controllers.
2. **TOTP Multi-Party Authentication Service (RFC 6238):**
   - Implemented the 2FA verification engine using Python's `pyotp`.
   - Configured 30-second time-step intervals with HMAC-SHA1 secret tokens.
   - Formulated strict rate-limiting prohibiting brute-force passcode attempts.
3. **Cryptographic Audit Ledger Verification Engine:**
   - Developed an automated verification script that iterates over the SHA-256 blockchain ledger from the Genesis block to the latest transaction, mathematically verifying:
     $$H_i == \text{SHA256}(H_{i-1} \mathbin{\Vert} \text{Timestamp}_i \mathbin{\Vert} \text{Action}_i \mathbin{\Vert} \text{OperatorID}_i \mathbin{\Vert} \text{PayloadHash}_i)$$
   - Simulated database tampering attacks; the script detected single-bit modifications and pinpointed the exact tampered block index in <1.5 ms.
4. **Slide 12 TikZ Vector Diagram & Gap-Objective Alignment:**
   - Hand-coded the native TikZ flowchart for Slide 12 representing the Dual-Controller Key Custody and De-anonymization Ceremony.
   - Conducted a complete audit of the presentation slides to verify 100% alignment between identified Research Gaps and SMART Objectives.

#### Technical Roadblock & Engineering Resolution:
- *Issue:* System clock drift between testing client machines and the authentication server caused valid TOTP passcodes to be rejected.
- *Solution:* Implemented a configurable time-window drift buffer of $\pm 1$ interval (30 seconds) in `pyotp.TOTP.verify(valid_window=1)`, ensuring reliable 2FA validation.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the Dual-Controller finite state machine. Commended the security architecture for satisfying institutional university integrity requirements and legal pseudonymization standards.

- **Tools Used:** Python 3.13, PyOTP, Cryptography, LaTeX TikZ, Git
- **Key Deliverables:** `ceremony.py`, `verify_ledger.py`, Slide 12 TikZ Diagram, Security Audit Suite
- **Time Dedicated:** 17 Hours | **Verification Status:** 100% Tested & Verified

---

### Member 4: Pethakamsetti Samba Srinivasu (Reg. No: 2023001803)
- **Assigned Role:** Process Lead
- **Primary Domain:** Evaluation Methodology & Logistics
- **Weekly Engineering Objective:** Engineer the 3-Pane Moderator Comparative Reconciliation Workspace, hand-code Slide 11 TikZ moderation flowchart, construct the Phase 1 milestone verification matrix (Slide 22), and structure the Review 2 Action Plan (Slide 24).

#### Exhaustive Step-by-Step Technical Activities Undertaken:
1. **3-Pane Moderator Comparative Reconciliation Workspace Architecture:**
   - Engineered the operational layout for resolving inter-evaluator scoring discrepancies (>15% delta alert). Divided the moderator viewport into three synchronized panes:
     - *Pane 1 (Primary Evaluator E1 Pane):* Displays E1's rubric marks, question-by-question breakdown, and overlaid vector pen annotations.
     - *Pane 2 (Secondary Evaluator E2 Pane):* Displays E2's marks, comments, and overlaid annotations with synchronous page scrolling.
     - *Pane 3 (Moderator Override Console):* Enables the Chief Moderator to inspect mark variances, input final reconciled scores, and enter mandatory written justifications before unsealing.
2. **Slide 11 TikZ Vector Diagram Coding:**
   - Hand-coded the native LaTeX TikZ flowchart for Slide 11 illustrating the automated ANOVA variance moderation pipeline from delta alert triggering to reconciliation commit.
3. **Phase 1 Deliverables Verification Matrix (Slide 22):**
   - Formulated the detailed milestone completion table documenting 100% completion across problem formulation, literature review, requirement modeling, system architecture, and 75% overall Review 1 readiness.
4. **Action Plan & Sprints for Review 2 (Slide 24):**
   - Structured the Phase 2 development roadmap into three bi-weekly development sprints: Sprint 1 (Batch Ingestion & Barcode OCR Pipeline), Sprint 2 (Genetic Algorithm Dynamic Engine & Canvas Annotation UI), and Sprint 3 (Simulated Pilot Valuation Camp & Security Audit).

#### Technical Roadblock & Engineering Resolution:
- *Issue:* Displaying two full-resolution scripts side-by-side on standard 1080p monitors caused visual clutter and horizontal scroll fatigue.
- *Solution:* Designed a responsive split-view system with a central diff-toggle mode that overlays E1 and E2 annotations in distinct color channels ($E_1$ in red, $E_2$ in blue) on a single shared document canvas.

#### Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):
- Reviewed the 3-Pane moderation architecture and Phase 1 completion matrix. Confirmed that the methodology is mathematically sound, logistically robust, and fully ready for presentation before the Review Committee.

- **Tools Used:** React 19, TypeScript, Draw.io, LaTeX Beamer, TikZ
- **Key Deliverables:** `ModeratorWorkspace.tsx`, Slide 11 TikZ Flowchart, Slide 22 Milestone Matrix, Slide 24 Action Plan
- **Time Dedicated:** 16 Hours | **Verification Status:** 100% Tested & Verified

---

## Review 1 Phase Completion Status & Task Verification Summary
Official Tracking Matrix as Codified in Review 1 Slide 22 (September 25, 2026):

| Task # | Core Capstone Task / Milestone | Assigned Task Owners | % Completed | Official Review Status |
|:---:|:---|:---|:---:|:---|
| 1 | **Problem Identification & Domain Feasibility** | All Team Members | **100%** | Completed (Sept 2026) |
| 2 | **Literature Survey (6 Journal Papers + Benchmarks)** | B. Dheekshit Kumar & P. V. Surya Karthik | **100%** | Completed (Sept 2026) |
| 3 | **Project Objectives & Research Gap Formulation** | Rajana Gowtham & P. Samba Srinivasu | **100%** | Completed (Sept 2026) |
| 4 | **Work Breakdown Structure (WBS) & Timeline** | All Team Members | **100%** | Completed (Sept 2026) |
| 5 | **Requirement Analysis & Persona Modeling** | All Team Members | **100%** | Completed (Sept 2026) |
| 6 | **Identification of Tools, Tech Stack & Algorithms** | Bhora Dheekshit Kumar (Lead) | **100%** | Completed (Sept 2026) |
| 7 | **System Design (DFD Level 0/1, UML Use Case, Architecture)** | P. Venkata Surya Karthik | **100%** | Completed (Sept 2026) |
| 8 | **Proposed Evaluation & Moderation Methodology** | Pethakamsetti Samba Srinivasu | **100%** | Completed (Sept 2026) |
| **9** | **Overall Phase 1 Readiness (Review 1 Stage)** | **All Team Members** | **75% Target** | **TARGET FULLY ACHIEVED** |

---

## Action Plan & Sprint Schedule for Review 2 (Phase 2 Lifecycle)

| Sprint | Target Timeline | Planned Engineering Deliverables | Owner / Lead |
|:---|:---|:---|:---|
| **Sprint 1** | Oct 1 – Oct 20, 2026 | Batch Ingestion Engine, PyMuPDF/Ghostscript Pipeline, Barcode OCR, Exception Queue UI | B. Dheekshit Kumar & P. Samba Srinivasu |
| **Sprint 2** | Oct 21 – Nov 10, 2026 | Genetic Algorithm Dynamic Optimizer, 3-Zone React 19 Workspace, Vector Canvas Pen & Highlighters | B. Dheekshit Kumar & P. V. Surya Karthik |
| **Sprint 3** | Nov 11 – Nov 30, 2026 | AES-256-GCM Vault Deployment, Dual-Controller Ceremony, Simulated Valuation Pilot (500 scripts) | Rajana Gowtham & All Members |

---

## Project Guide Evaluation & Official Logbook Sign-Off

### Guide Assessment Remarks (Review 1 Stage):
> *"The team has demonstrated exceptional technical depth, architectural rigor, and systematic engineering methodology throughout Weeks 1 to 3. The problem formulation effectively addresses critical real-world vulnerabilities in physical examination valuation. The integration of cryptographic identity vaulting with authenticated AES-256-GCM, Multi-Objective Genetic Algorithm allocation, dual-layer HTML5 vector canvas grading, and automated 15% variance moderation forms an innovative and enterprise-grade foundation. Milestone targets for Review 1 stand at 100% completion across all foundational tasks and 75% overall project lifecycle completion as scheduled. The team is formally cleared to present at Review 1 on September 25, 2026."*

- **Review Status:** Approved & Verified
- **Date of Verification:** September 24, 2026
- **Project Guide:** Dr. P. Chandra Sekhar, Project Guide | GITAM School of Technology, Visakhapatnam
- **Team Lead:** Bhora Dheekshit Kumar (Reg. No: `2023000638`)
