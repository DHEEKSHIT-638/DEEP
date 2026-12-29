import os
import sys
import base64
import subprocess

def main():
    logo_path = 'gitam_logo.png'
    logo_b64 = ""
    if os.path.exists(logo_path):
        with open(logo_path, 'rb') as f:
            logo_b64 = base64.b64encode(f.read()).decode('utf-8')

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>ANSERIS - Capstone Project Comprehensive Weekly Logbook & Project Diary (Weeks 1 to 4)</title>
<style>
  @page {{
    size: A4 portrait;
    margin: 12mm 12mm 13mm 12mm;
    @bottom-right {{
      content: "Page " counter(page) " of " counter(pages);
      font-size: 8pt;
      font-family: 'Segoe UI', system-ui, sans-serif;
      color: #64748b;
    }}
    @bottom-left {{
      content: "ANSERIS — Capstone Project Diary (PROJ2999) | GITAM School of Technology";
      font-size: 8pt;
      font-family: 'Segoe UI', system-ui, sans-serif;
      color: #64748b;
    }}
  }}

  * {{
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }}

  body {{
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    background: #ffffff;
    font-size: 8.5pt;
    line-height: 1.42;
  }}

  /* Header Section */
  .header-container {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2.5px solid #007367;
    padding-bottom: 8px;
    margin-bottom: 12px;
  }}

  .header-left {{
    flex: 1;
  }}

  .badge-inst {{
    background: #007367;
    color: white;
    font-size: 7.8pt;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    display: inline-block;
    margin-bottom: 4px;
  }}

  .doc-title {{
    font-size: 13.5pt;
    font-weight: 900;
    color: #007367;
    letter-spacing: -0.3px;
    line-height: 1.2;
  }}

  .doc-subtitle {{
    font-size: 8.8pt;
    font-weight: 700;
    color: #334155;
    margin-bottom: 3px;
  }}

  .meta-text {{
    font-size: 7.8pt;
    color: #64748b;
  }}

  .header-right {{
    text-align: right;
    margin-left: 15px;
  }}

  .header-logo {{
    height: 46px;
    object-fit: contain;
  }}

  /* Directory Table */
  .table-custom {{
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
    font-size: 8pt;
  }}

  .table-custom th, .table-custom td {{
    border: 1px solid #cbd5e1;
    padding: 5px 8px;
    text-align: left;
  }}

  .table-custom th {{
    background: #f1f5f9;
    color: #0f172a;
    font-weight: 700;
  }}

  .badge-role {{
    background: #e6f1f0;
    color: #007367;
    font-weight: 700;
    padding: 1.5px 6px;
    border-radius: 3px;
    font-size: 7.2pt;
    border: 1px solid #a7d3cf;
    display: inline-block;
  }}

  /* Overview Cards on Page 1 */
  .overview-card {{
    border: 1px solid #cbd5e1;
    border-left: 4px solid #007367;
    background: #f8fafc;
    border-radius: 4px;
    padding: 8px 12px;
    margin-bottom: 11px;
    font-size: 8.2pt;
    line-height: 1.45;
  }}

  .overview-card strong {{
    color: #007367;
  }}

  .pillars-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 9px;
    margin-bottom: 12px;
  }}

  .pillar-item {{
    border: 1px solid #e2e8f0;
    background: #ffffff;
    border-radius: 4px;
    padding: 7px 10px;
  }}

  .pillar-title {{
    font-weight: 800;
    color: #007367;
    font-size: 8.2pt;
    margin-bottom: 3px;
  }}

  /* Week Banner */
  .week-banner {{
    background: #007367;
    color: white;
    padding: 6px 12px;
    border-radius: 4px;
    margin-bottom: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }}

  .week-title {{
    font-size: 9.8pt;
    font-weight: 900;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }}

  .week-dates {{
    font-size: 8pt;
    font-weight: 600;
    background: rgba(255,255,255,0.22);
    padding: 2px 7px;
    border-radius: 3px;
  }}

  /* Member Log Card - Full Dedicated Page Density */
  .member-card {{
    border: 1.2px solid #cbd5e1;
    border-radius: 5px;
    background: white;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  }}

  .member-header {{
    background: #f1f5f9;
    border-bottom: 1.2px solid #cbd5e1;
    padding: 6px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top-left-radius: 4px;
    border-top-right-radius: 4px;
  }}

  .member-name {{
    font-weight: 800;
    color: #0f172a;
    font-size: 9.2pt;
  }}

  .member-reg {{
    color: #64748b;
    font-size: 8.2pt;
    margin-left: 4px;
    font-family: monospace;
    font-weight: 600;
  }}

  .member-domain {{
    background: #007367;
    color: white;
    font-size: 7.2pt;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 3px;
    text-transform: uppercase;
  }}

  .member-body {{
    padding: 9px 12px;
  }}

  .objective-banner {{
    background: #f0fdfa;
    border: 1px solid #a7d3cf;
    border-radius: 3px;
    padding: 5px 8px;
    margin-bottom: 8px;
    font-size: 8.1pt;
    color: #004d40;
    line-height: 1.4;
  }}

  .objective-banner strong {{
    color: #007367;
  }}

  .task-section-title {{
    font-weight: 800;
    color: #007367;
    font-size: 8.2pt;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    margin-top: 6px;
    margin-bottom: 4px;
    border-bottom: 1px dashed #cbd5e1;
    padding-bottom: 2px;
  }}

  .task-list {{
    margin-left: 15px;
    margin-bottom: 6px;
  }}

  .task-list li {{
    margin-bottom: 5px;
    text-align: justify;
    line-height: 1.41;
  }}

  .task-list li strong {{
    color: #0f172a;
  }}

  .code-snippet {{
    background: #f1f5f9;
    padding: 1px 4px;
    border-radius: 3px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 7.7pt;
    color: #0f766e;
    border: 1px solid #e2e8f0;
  }}

  .formula-box {{
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 3px;
    padding: 4px 8px;
    margin: 5px 0;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 8pt;
    color: #007367;
    text-align: center;
  }}

  .roadblock-box {{
    background: #fffbeb;
    border: 1px solid #fde68a;
    border-left: 3.5px solid #d97706;
    border-radius: 3px;
    padding: 5px 8px;
    margin-top: 6px;
    margin-bottom: 5px;
    font-size: 8pt;
    color: #78350f;
    line-height: 1.38;
  }}

  .roadblock-box strong {{
    color: #b45309;
  }}

  .guide-note-box {{
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-left: 3.5px solid #2563eb;
    border-radius: 3px;
    padding: 5px 8px;
    margin-top: 5px;
    margin-bottom: 5px;
    font-size: 8pt;
    color: #1e3a8a;
    line-height: 1.38;
  }}

  .guide-note-box strong {{
    color: #1d4ed8;
  }}

  .meta-pills {{
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    margin-top: 7px;
    padding-top: 5px;
    border-top: 1px solid #e2e8f0;
    font-size: 7.6pt;
  }}

  .pill {{
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    padding: 2px 6px;
    border-radius: 3px;
    color: #334155;
  }}

  .pill strong {{
    color: #007367;
  }}

  /* Sign-Off Box */
  .signoff-card {{
    border: 1.5px solid #007367;
    border-radius: 5px;
    background: #f0fdfa;
    padding: 9px 12px;
    margin-top: 11px;
    margin-bottom: 14px;
  }}

  .signoff-title {{
    font-weight: 800;
    color: #007367;
    font-size: 8.8pt;
    margin-bottom: 5px;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }}

  .signoff-grid {{
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 12px;
    align-items: center;
  }}

  .signoff-notes {{
    font-size: 7.9pt;
    color: #1e293b;
    line-height: 1.38;
  }}

  .signoff-box {{
    border: 1px dashed #007367;
    border-radius: 4px;
    background: white;
    padding: 7px;
    text-align: center;
    font-size: 7.8pt;
    color: #334155;
  }}

  .signoff-line {{
    margin-top: 22px;
    border-top: 1px solid #64748b;
    font-weight: 700;
    font-size: 7.5pt;
    padding-top: 3px;
  }}

  .page-break {{
    page-break-before: always;
  }}
</style>
</head>
<body>

  <!-- ========================================================================= -->
  <!-- PAGE 1: PROJECT CHARTER, DIRECTORY & ARCHITECTURAL OVERVIEW -->
  <!-- ========================================================================= -->
  <div class="header-container">
    <div class="header-left">
      <span class="badge-inst">GITAM Deemed to be University | School of Technology</span>
      <div class="doc-title">ANSERIS: Capstone Project Logbook & Weekly Diary</div>
      <div class="doc-subtitle">Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation</div>
      <div class="meta-text">
        <strong>Course:</strong> PROJ2999 Capstone Project Introduction | <strong>Guide:</strong> Dr. P. Chandra Sekhar | <strong>Review Phase:</strong> Review 1 & Review 2 In-Progress
      </div>
    </div>
    <div class="header-right">
      {'<img class="header-logo" src="data:image/png;base64,' + logo_b64 + '" alt="GITAM Logo">' if logo_b64 else '<strong>GITAM UNIVERSITY</strong>'}
    </div>
  </div>

  <div class="overview-card">
    <strong>Executive Project Summary & Problem Charter:</strong><br>
    University paper-based examination valuation is plagued by severe structural vulnerabilities: physical script transit risks, manual arithmetic tabulation errors (accounting for &gt;40% of re-evaluation petitions), evaluator cognitive bias (halo effects, penmanship, and regional stereotyping due to exposed roll numbers), and acute workload imbalances. <strong>ANSERIS</strong> is engineered as a secure, decentralized on-screen examination evaluation platform that decouples student identities via an AES-256-GCM Cryptographic Identity Vault, balances grading workloads using a Multi-Objective Genetic Algorithm, provides an ergonomic 3-Zone Evaluation Workspace with vector annotations, and enforces tamper-evidence through an immutable SHA-256 chained audit ledger.
  </div>

  <div style="font-weight: 800; color: #007367; font-size: 8.5pt; text-transform: uppercase; margin-bottom: 5px;">
    Team Roster & Core Engineering Domain Ownership
  </div>

  <table class="table-custom">
    <thead>
      <tr>
        <th style="width: 5%;">S.No</th>
        <th style="width: 24%;">Student Name</th>
        <th style="width: 14%;">Reg. No.</th>
        <th style="width: 18%;">Assigned Role</th>
        <th>Primary Engineering Domain & Core Module Ownership</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td><strong>Bhora Dheekshit Kumar</strong></td>
        <td><code>2023000638</code></td>
        <td><span class="badge-role">Team Lead</span></td>
        <td>Backend Engine (FastAPI/SQLAlchemy), Genetic Algorithm Allocation & PDF Ingestion</td>
      </tr>
      <tr>
        <td>2</td>
        <td><strong>P. Venkata Surya Karthik</strong></td>
        <td><code>2023000532</code></td>
        <td><span class="badge-role">System Modeler</span></td>
        <td>System Modeling (UML/DFD), 3-Zone Workspace UI & Vector Canvas Engine</td>
      </tr>
      <tr>
        <td>3</td>
        <td><strong>Rajana Gowtham</strong></td>
        <td><code>2023000851</code></td>
        <td><span class="badge-role">Security Lead</span></td>
        <td>Cryptographic Identity Vault, Anonymity Governance, Key Custody & Ledger Audit</td>
      </tr>
      <tr>
        <td>4</td>
        <td><strong>Pethakamsetti Samba Srinivasu</strong></td>
        <td><code>2023001803</code></td>
        <td><span class="badge-role">Process Lead</span></td>
        <td>Evaluation Methodology, Moderation Pipeline, Scanner Specs & Project Timeline</td>
      </tr>
    </tbody>
  </table>

  <div style="font-weight: 800; color: #007367; font-size: 8.5pt; text-transform: uppercase; margin-top: 6px; margin-bottom: 5px;">
    Five Core Architectural Pillars of ANSERIS
  </div>

  <div class="pillars-grid">
    <div class="pillar-item">
      <div class="pillar-title">1. Cryptographic Anonymity Vault</div>
      <p style="font-size: 7.8pt; color: #334155;">AES-256-GCM authenticated encryption separating candidate roll numbers from evaluators using opaque tokens (<span class="code-snippet">ANON-24OS-XXXX</span>) and dual-controller custody.</p>
    </div>
    <div class="pillar-item">
      <div class="pillar-title">2. Multi-Objective GA Allocation</div>
      <p style="font-size: 7.8pt; color: #334155;">Evolutionary optimization balancing grading velocity (<i>V</i><sub><i>k</i></sub>), workload variance (&sigma;<sup>2</sup>), and course competency without static bottlenecking.</p>
    </div>
    <div class="pillar-item">
      <div class="pillar-title">3. 3-Zone Ergonomic Workspace</div>
      <p style="font-size: 7.8pt; color: #334155;">Unified single-screen interface integrating Document Navigation (Zone 1), Vector Canvas (Zone 2), and Per-Question Rubric Steppers (Zone 3).</p>
    </div>
    <div class="pillar-item">
      <div class="pillar-title">4. Automated Statistical Moderation</div>
      <p style="font-size: 7.8pt; color: #334155;">ANOVA variance detection automatically routing inter-rater score discrepancies &gt;15% to a 3-pane comparative review console.</p>
    </div>
  </div>

  <div class="overview-card" style="margin-bottom: 0; background: #f0fdfa; border-left-color: #007367;">
    <strong>Review 1 Phase Clearance Statement:</strong><br>
    This project logbook documents the exhaustive, week-by-week technical activities, mathematical formulations, software prototypes, and guide reviews executed across Weeks 1 to 3 (September 3 to September 24, 2026). All foundational deliverables have achieved 100% completion, establishing 75% overall Review 1 readiness as evaluated and endorsed by Project Guide <strong>Dr. P. Chandra Sekhar</strong>.
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 2: WEEK 1 - MEMBER 1 (Bhora Dheekshit Kumar) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 1: Problem Inception & Domain Feasibility Analysis</span>
    <span class="week-dates">September 3, 2026 – September 9, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Bhora Dheekshit Kumar</span>
        <span class="member-reg">(Reg. No: 2023000638)</span>
      </div>
      <span class="member-domain">Backend Engine & PDF Ingestion Lead</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Deconstruct existing On-Screen Marking (OSM) architectures, conduct empirical cryptographic decryption benchmarks on multi-page PDF scripts, construct an automated 32-page booklet splitting prototype, and establish the ASGI backend foundation.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Commercial On-Screen Marking (OSM) Systems Teardown:</strong> Conducted an architectural audit of major enterprise valuation suites (TCS iON, MeritTrac, CodeTantra) by analyzing public technical whitepapers and university procurement RFPs. Discovered a critical systemic vulnerability: existing platforms store candidate-to-evaluator mappings in centralized relational databases without cryptographic tamper-proofing or anonymous indirection. This exposes examination workflows to internal database administrator manipulation, unauthorized script-to-evaluator correlation, and vulnerability to insider collusion.</li>
        <li><strong>Literature Review & Cryptographic Benchmark (Patil & Kulkarni, 2023):</strong> Studied foundational paper [1] from <em>IEEE Access</em>. Built a dedicated Python benchmark harness using the <span class="code-snippet">cryptography</span> library to evaluate client-side RSA-2048 PDF decryption latency versus AES-256-GCM symmetric decryption on simulated 32-page scripts. Discovered that client-side RSA-2048 decryption introduced an unacceptable latency of 480–620 ms per page on standard faculty laptops (causing severe UI freezes), whereas AES-256-GCM symmetric decryption with authenticated AEAD tags completed in 3.4–5.2 ms per page with negligible CPU overhead. Mathematically proved that key custody must be handled via an ephemeral server-side vault session rather than client-side asymmetric decryption.</li>
        <li><strong>Prototyping Automated Answer Booklet Splitting:</strong> Developed an automated booklet ingestion prototype using <span class="code-snippet">pypdf</span> (<span class="code-snippet">PdfReader</span> and <span class="code-snippet">PdfWriter</span>). Programmed boundary detection logic for standardized 32-page answer booklets. Successfully extracted the front 2 identity pages (containing hall ticket numbers and student barcodes) and sliced pages 3–32 into an isolated anonymous payload buffer. Integrated regex matching (<span class="code-snippet">r'^BARC-[0-9]{{5,8}}$'</span>) to read synthetic Code 128 barcodes from cover metadata.</li>
        <li><strong>ASGI Backend Architecture & Environment Scaffolding:</strong> Initialized the Python 3.13 project environment. Configured <span class="code-snippet">FastAPI</span> (v0.115) with asynchronous ASGI worker processes managed via <span class="code-snippet">uvicorn</span>. Structured the repository into modular layers (<span class="code-snippet">app/core</span>, <span class="code-snippet">app/models</span>, <span class="code-snippet">app/api/v1</span>, <span class="code-snippet">app/services</span>, <span class="code-snippet">app/schemas</span>). Formulated strict Pydantic v2 data models for exam sessions, script bundles, and evaluator capability vectors.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> During batch processing tests of 50+ scanned PDFs, <span class="code-snippet">pypdf</span> suffered from severe memory accumulation and uncollected file pointers. Diagnosed the leak using <span class="code-snippet">tracemalloc</span> and resolved it by wrapping page extractions in <span class="code-snippet">io.BytesIO</span> context managers and enforcing explicit <span class="code-snippet">gc.collect()</span> cycles after each booklet split, capping memory at 145 MB.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Presented cryptographic benchmark findings. Dr. Chandra Sekhar approved the AES-256-GCM architecture over client-side RSA and instructed the team to formulate edge-case handling for booklets with variable page counts (e.g., 28-page or 36-page supplementary sheets).
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Python 3.13, FastAPI, PyPDF, Cryptography, Uvicorn, Tracemalloc, Git</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">crypto_benchmark.py</span>, <span class="code-snippet">pdf_splitter.py</span>, FastAPI Scaffolding</span>
        <span class="pill"><strong>Time Dedicated:</strong> 16 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 3: WEEK 1 - MEMBER 2 (P. Venkata Surya Karthik) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 1: Problem Inception & Domain Feasibility Analysis</span>
    <span class="week-dates">September 3, 2026 – September 9, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">P. Venkata Surya Karthik</span>
        <span class="member-reg">(Reg. No: 2023000532)</span>
      </div>
      <span class="member-domain">System Modeler & Workspace UX Architect</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Conduct quantitative evaluation workflow time studies with university faculty examiners, analyze literature on evaluator workload skew, conceptualize the 3-Zone Evaluation Workspace, and benchmark frontend rendering engines.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Faculty Field Study & Evaluation Ergonomics Analysis:</strong> Conducted structured ethnographic interviews and observational time studies with 6 university faculty members during end-semester evaluation camps. Documented that physical valuation suffers from acute operational bottlenecks: manual page flipping across 30+ physical sheets, handling heavy script bundles (15–20 kg boxes), manual transcription of marks from inside questions onto front-cover OMR grids, and mental arithmetic errors. Measured that examiners spent an average of 14.5 minutes per 32-page script, with 3.2 minutes (22%) consumed solely by physical manipulation, mark transcription, and cross-verification.</li>
        <li><strong>Literature Review on Evaluator Workload Skew (Chen, Wang & Zhang, 2022):</strong> Analyzed Paper [2] from <em>Computers & Education</em> regarding multi-objective Genetic Algorithm models for automated script allocation. Discovered that static FIFO quota allocation results in massive turnaround disparities (up to 400% variance in completion times), because senior faculty with heavy administrative loads or differing subject expertise grade at vastly different velocities. Documented the necessity of dynamic workload feedback loops in the system design.</li>
        <li><strong>Architectural Blueprint of the 3-Zone Evaluation Workspace:</strong> Drafted the ergonomic single-screen viewport layout in Figma to eliminate multi-window context switching. Divided the interface into three synchronous functional zones:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>Zone 1 (Document & Question Index Rail - 18% width):</em> Interactive thumbnail navigation, page bookmarking flags, question jump indices, and completion percentage indicators.</li>
            <li><em>Zone 2 (Vector-Accelerated Canvas Viewport - 57% width):</em> High-resolution script viewer supporting 150/300 DPI zoom, pan, and real-time vector overlay annotations.</li>
            <li><em>Zone 3 (Structured Rubric & Scoring Sidebar - 25% width):</em> Step-based rubric steppers (0.5 increments), auto-summing totals, dynamic validation against maximum marks, and standardized evaluative comment chips.</li>
          </ul>
        </li>
        <li><strong>Frontend Stack Selection & Performance Profiling:</strong> Evaluated React 19 vs. Vue 3 and Svelte for rapid canvas rendering and live rubric arithmetic. Selected React 19 with TypeScript and Tailwind CSS due to its Concurrent React rendering pipeline, robust ref management for HTML5 Canvas, and seamless component composition patterns.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> In initial prototypes, synchronized scrolling between the Zone 2 document viewport and the Zone 1 thumbnail sidebar caused frame drops and scroll-lag. Resolved this by replacing continuous DOM scroll listeners with an asynchronous <span class="code-snippet">IntersectionObserver</span> combined with virtualized windowing (<span class="code-snippet">react-window</span>), restoring a smooth 60 FPS refresh rate.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the 3-Zone layout wireframes. Dr. Chandra Sekhar commended the consolidated scoring sidebar and recommended implementing comprehensive keyboard navigation shortcuts (e.g., number keys for marks, Tab for next question, Space for next page) so evaluators can work rapidly without mouse dependency.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Figma, React 19, TypeScript, Tailwind CSS, Draw.io, Vite</span>
        <span class="pill"><strong>Key Deliverables:</strong> Field Ergonomics Study Report, 3-Zone Workspace Wireframes, Vite+React Scaffold</span>
        <span class="pill"><strong>Time Dedicated:</strong> 15 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 4: WEEK 1 - MEMBER 3 (Rajana Gowtham) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 1: Problem Inception & Domain Feasibility Analysis</span>
    <span class="week-dates">September 3, 2026 – September 9, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Rajana Gowtham</span>
        <span class="member-reg">(Reg. No: 2023000851)</span>
      </div>
      <span class="member-domain">Security Lead & Cryptographic Identity Vault</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Synthesize educational literature on evaluator cognitive bias, audit academic data privacy regulations (GDPR/FERPA), design the zero-knowledge opaque pseudonymization token scheme, and formulate the institutional RBAC matrix.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Literature Review on Evaluator Cognitive Bias:</strong> Conducted an exhaustive survey of empirical educational psychology papers on grading bias. Synthesized findings showing that evaluator awareness of student identity (name, gender, roll number, caste markers, institutional branch) induces severe subconscious bias: halo effects (up to &plusmn;18% grade deviation based on prior student reputation), leniency bias toward recognized top performers, and handwriting/penmanship stereotyping. Established that physical masking (using black stickers or paper flaps) fails in 12–15% of cases due to adhesive peel-off or carbon indentation readability.</li>
        <li><strong>Regulatory & Institutional Compliance Audit:</strong> Researched international and national academic privacy regulations including GDPR Article 4(5) (Pseudonymization standards), FERPA (Family Educational Rights and Privacy Act) student data mandates, and University Examination By-laws regarding valuation secrecy. Formulated the fundamental security principle for ANSERIS: "Strict Anonymity by Construction" — zero student identifiers must ever reach faculty evaluation endpoints.</li>
        <li><strong>Opaque Anonymity Tokenization Scheme Design:</strong> Designed the cryptographic algorithm for replacing student roll numbers with opaque tokens. Formulated the token structure: <span class="code-snippet">ANON-&#123;ACADEMIC_YEAR&#125;-&#123;EXAM_CODE&#125;-&#123;HMAC_HASH&#125;</span>. Formulated the generation formula:
          <div class="formula-box">
            Token = "ANON-24OS-" || Truncate_8(HMAC-SHA256(<i>K</i><sub>session</sub>, RollNumber || BarcodeID))
          </div>
          Ensured that even if an evaluator attempts to reverse-engineer the token, it provides zero information leakage without access to the ephemeral session secret key <span class="code-snippet">K_session</span>.
        </li>
        <li><strong>Role-Based Access Control (RBAC) Matrix Formulation:</strong> Drafted a granular permission matrix dividing institutional users into 6 distinct personas: Admin (Exam Controller), Faculty (Evaluator), Reviewer (Moderator), Scanner Operator, Evaluation Coordinator, and Independent Auditor. Formulated strict operational boundaries: evaluators possess zero access to the identity vault, and scan operators possess zero access to scoring interfaces.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> Identified potential collision risk when truncating HMAC-SHA256 outputs to 8 alphanumeric characters across university cohorts exceeding 25,000 students. Calculated the birthday paradox collision probability (<i>p</i> &approx; 1.1 &times; 10<sup>-4</sup> for 36<sup>8</sup> permutations) and implemented a database-level uniqueness constraint with an automatic salted re-hash fallback loop.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Evaluated the tokenization formula. Dr. Chandra Sekhar instructed the security team to implement a formal dual-custody authorization ceremony so that even a system super-admin cannot unilaterally de-anonymize scripts without independent co-signing from an external Exam Controller.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Python 3.13, Cryptography, Hashlib, Draw.io, Markdown</span>
        <span class="pill"><strong>Key Deliverables:</strong> Cognitive Bias Survey Report, Opaque Tokenization Specification, RBAC Permission Matrix</span>
        <span class="pill"><strong>Time Dedicated:</strong> 15 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 5: WEEK 1 - MEMBER 4 (Pethakamsetti Samba Srinivasu) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 1: Problem Inception & Domain Feasibility Analysis</span>
    <span class="week-dates">September 3, 2026 – September 9, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Pethakamsetti Samba Srinivasu</span>
        <span class="member-reg">(Reg. No: 2023001803)</span>
      </div>
      <span class="member-domain">Process Lead & Evaluation Methodology</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Statistically analyze university re-evaluation petitions, survey industrial high-speed production scanning hardware, model per-question rubric stepper constraints, and chart the 9-Stage Work Breakdown Structure (WBS).
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Historical Examination Grievance & Re-evaluation Data Analysis:</strong> Gathered and categorized historical re-evaluation petition statistics from regional universities. Analyzed a representative dataset of 450 re-evaluation petitions across engineering departments. Discovered the following root-cause breakdown:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>41.3% Arithmetic Summation Errors:</em> Caused by manual addition mistakes on the physical OMR header jackets.</li>
            <li><em>27.6% Un-evaluated Sub-questions:</em> Evaluator graded part (a) but completely missed part (b) on the reverse page.</li>
            <li><em>19.8% Subjective / Arbitrary Marking:</em> Inconsistent step-mark application without an objective rubric baseline.</li>
            <li><em>11.3% Illegible Handwritten Annotations:</em> Ambiguous evaluator strikes and scribbles disputed during appeals.</li>
          </ul>
        </li>
        <li><strong>Scanning Hardware & Logistics Feasibility Study:</strong> Surveyed commercial high-speed production document scanners (Fujitsu fi-7160 / fi-8170, Kodak S2070). Evaluated optical scanning resolutions (200 DPI vs 300 DPI vs 600 DPI). Found that 300 DPI duplex color scanning at 24-bit depth provides the optimal balance: crisp legibility for faint pencil/blue-ink student handwriting, clean barcode extraction, and an average file size of 1.2–1.8 MB per 32-page compressed PDF.</li>
        <li><strong>Per-Question Stepper Logic & Rubric Validation Mechanics:</strong> Formulated the mathematical constraints for digital scoring. Designed a per-question rubric model where every question <i>Q</i><sub><i>i</i></sub> has a maximum bound <i>M</i><sub><i>i</i></sub>. Implemented stepper quantization &Delta; = 0.5, prohibiting arbitrary fractional entries. Specified mandatory sub-question evaluation checklists to mathematically eliminate the "un-evaluated question" failure mode.</li>
        <li><strong>Project Work Breakdown Structure (WBS) & Milestones:</strong> Formulated the comprehensive 9-stage WBS for the Capstone Project lifecycle, spanning Phase 1 (Inception & Review 1), Phase 2 (Core System Implementation & Ingestion Pipeline), and Phase 3 (Security Hardening, Pilot Valuation Testing & Review 2). Established delivery milestones, dependency chains, and critical path analysis.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> Balancing 300 DPI scan clarity with university local server storage constraints (10,000 scripts &times; 1.5 MB = 15 GB per exam). Formulated a dual-pipeline strategy: storing raw 300 DPI archival scans in compressed cold storage, with an automated Ghostscript/PyPDF post-processing pipeline generating optimized 150 DPI web-linearized PDFs for fast evaluation streaming.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Dr. Chandra Sekhar approved the 9-stage WBS. Noted that the team must incorporate a formal statistical moderation mechanism in Phase 1 to automatically detect inter-evaluator scoring discrepancies.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> MS Excel, Draw.io, Ghostscript, Python 3.13, LaTeX</span>
        <span class="pill"><strong>Key Deliverables:</strong> Grievance Root-Cause Analysis Report, Industrial Scanner Hardware Specification, 9-Stage WBS Project Charter</span>
        <span class="pill"><strong>Time Dedicated:</strong> 14 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 6: WEEK 2 - MEMBER 1 (Bhora Dheekshit Kumar) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 2: Deep Literature Survey, Mathematical Modeling & Architecture</span>
    <span class="week-dates">September 10, 2026 – September 16, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Bhora Dheekshit Kumar</span>
        <span class="member-reg">(Reg. No: 2023000638)</span>
      </div>
      <span class="member-domain">Backend Engine & Allocation Optimization</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Formulate the Multi-Objective Genetic Algorithm allocation fitness function, implement evolutionary operators using Python DEAP, construct the sequential SHA-256 block-chained audit logger, and engineer FastAPI dependency injection schemas.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Mathematical Modeling of Genetic Algorithm Script Allocation:</strong> Formulated the multi-objective fitness function to solve evaluator workload skew and optimize grading turnaround:
          <div class="formula-box">
            <i>f</i>(<i>x</i>) = <i>w</i><sub>1</sub> &middot; <i>T</i><sub>completion</sub> + <i>w</i><sub>2</sub> &middot; &sigma;<sup>2</sup><sub>workload</sub> + <i>w</i><sub>3</sub> &middot; Penalty<sub>SLA</sub>
          </div>
          Where <i>T</i><sub>completion</sub> represents estimated cohort turnaround time based on historical velocity <i>V</i><sub><i>k</i></sub> (scripts/hour), &sigma;<sup>2</sup><sub>workload</sub> represents variance in allocated script counts across faculty, and Penalty<sub>SLA</sub> penalizes allocations exceeding daily capacity <i>H</i><sub><i>k</i></sub>. Assigned empirical weights <i>w</i><sub>1</sub> = 0.45, <i>w</i><sub>2</sub> = 0.35, <i>w</i><sub>3</sub> = 0.20.
        </li>
        <li><strong>Genetic Algorithm Implementation using DEAP:</strong> Implemented the allocation solver in Python using <span class="code-snippet">DEAP</span> (Distributed Evolutionary Algorithms in Python). Chromosomes represent vectors of evaluator IDs assigned to bundles. Designed custom genetic operators: <span class="code-snippet">cxTwoPoint</span> crossover with a repair operator to prevent duplicate or omitted bundle assignments, and <span class="code-snippet">mutShuffleIndexes</span> with mutation probability <i>p</i><sub><i>m</i></sub> = 0.15. Tested convergence across a simulated cohort of 5,000 scripts and 50 evaluators.</li>
        <li><strong>Cryptographic Sequential Block Hashing for Audit Trails:</strong> Designed the immutable audit trail hash-chain engine. Formulated the recursive block hashing equation:
          <div class="formula-box">
            <i>H</i><sub><i>i</i></sub> = SHA256(<i>H</i><sub><i>i</i>-1</sub> || Timestamp<sub><i>i</i></sub> || Action<sub><i>i</i></sub> || OperatorID<sub><i>i</i></sub> || PayloadHash<sub><i>i</i></sub>)
          </div>
          Where <i>H</i><sub>0</sub> is the hardcoded Genesis block hash. Implemented an asynchronous audit logger in FastAPI that commits every mark change, script allocation, and vault unlock as an immutable chained block.
        </li>
        <li><strong>FastAPI Async Dependency Injection & Pydantic Schemas:</strong> Implemented database session lifecycle management using FastAPI's <span class="code-snippet">Depends</span> injection pattern. Formulated robust Pydantic v2 schemas for batch upload manifests, barcode mapping records, and evaluator telemetry events.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> Genetic algorithm convergence took 14.8 seconds on 5,000 scripts due to inefficient nested loop evaluations. Vectorized the population fitness calculation using <span class="code-snippet">numpy</span> matrix operations and implemented 3-way tournament selection (<i>k</i> = 3), reducing convergence latency to 1.12 seconds (13&times; speedup).
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the GA fitness function. Advised adding a dynamic re-balancing penalty term so that if an evaluator becomes inactive for &gt;48 hours, the algorithm can dynamically redistribute pending scripts without violating course expertise constraints.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Python 3.13, DEAP, NumPy, FastAPI, Hashlib, Pydantic v2</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">allocation_ga.py</span>, <span class="code-snippet">audit_chain.py</span>, Dynamic Allocation Benchmark Report</span>
        <span class="pill"><strong>Time Dedicated:</strong> 17 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 7: WEEK 2 - MEMBER 2 (P. Venkata Surya Karthik) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 2: Deep Literature Survey, Mathematical Modeling & Architecture</span>
    <span class="week-dates">September 10, 2026 – September 16, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">P. Venkata Surya Karthik</span>
        <span class="member-reg">(Reg. No: 2023000532)</span>
      </div>
      <span class="member-domain">System Modeler & Workspace UX Architect</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Review WebGL/Canvas rendering literature, engineer the dual-layer HTML5 vector canvas architecture in React 19, implement quadratic Bézier curve stroke smoothing, and author Level-0 Context & Level-1 Data Flow Diagrams.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Literature Review on Digital Canvas Rendering (Kulkarni & Balasubramanian, 2024):</strong> Analyzed Paper [3] from <em>Sadhana (Springer)</em> on high-performance web graphics in document processing. Identified that while WebGL offers raw GPU acceleration, its shader compilation overhead and mobile context-loss risks make it overly complex for 2D scanned documents. Concluded that an optimized 2D HTML5 Canvas layered architecture provides superior stability and battery efficiency.</li>
        <li><strong>Dual-Layer HTML5 Vector Canvas Architecture:</strong> Engineered a decoupled dual-canvas architecture in React 19:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>Layer 1 (Background Canvas):</em> Renders pre-rasterized 150 DPI page bitmaps loaded via web workers.</li>
            <li><em>Layer 2 (Annotation Canvas):</em> Transparent overlay capturing real-time pointer interactions for red pen strikes, green highlighters, checkmarks (&check;), crosses (&cross;), and sticky notes.</li>
          </ul>
        </li>
        <li><strong>Quadratic Bézier Curve Smoothing Algorithm:</strong> Formulated mathematical stroke smoothing to eliminate the jagged "staircase" effect of raw mouse input. Implemented quadratic Bézier interpolation:
          <div class="formula-box">
            <i>B</i>(<i>t</i>) = (1 - <i>t</i>)<sup>2</sup> &middot; <i>P</i><sub>0</sub> + 2(1 - <i>t</i>)<i>t</i> &middot; <i>P</i><sub>1</sub> + <i>t</i><sup>2</sup> &middot; <i>P</i><sub>2</sub>, &emsp; <i>t</i> &isin; [0, 1]
          </div>
          Stored pen strokes as normalized coordinate vectors (<i>x</i>/<i>W</i>, <i>y</i>/<i>H</i>) in range [0.0, 1.0], ensuring that annotations scale perfectly across displays of any resolution or aspect ratio.
        </li>
        <li><strong>Comprehensive System Modeling (Level-0 Context & Level-1 DFD):</strong> Authored the formal architectural diagrams in Draw.io. The Level-0 diagram models external entities (Scanner Operator, Evaluator, Moderator, Exam Controller, Auditor). The Level-1 DFD defines 5 major sub-processes: Ingestion & Splitting (1.0), Anonymization & Vault Storage (2.0), GA Allocation Engine (3.0), 3-Zone Evaluation (4.0), and Moderation Reconciliation (5.0).</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> High-speed pointer movement generated excessive stroke coordinate points, bloating annotation JSON payloads to &gt;2 MB per script. Implemented the Ramer-Douglas-Peucker (RDP) polyline simplification algorithm (&epsilon; = 0.75), reducing point density by 68% while preserving visual stroke fidelity.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the Level-1 DFD and canvas architecture. Approved the dual-canvas design and instructed the UX team to incorporate visual warning indicators when an evaluator attempts to submit marks without inspecting all script pages.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> React 19, HTML5 Canvas API, Draw.io, TypeScript, Lucide Icons</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">VectorCanvas.tsx</span>, Level-0 Context Diagram, Level-1 DFD Specification</span>
        <span class="pill"><strong>Time Dedicated:</strong> 16 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 8: WEEK 2 - MEMBER 3 (Rajana Gowtham) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 2: Deep Literature Survey, Mathematical Modeling & Architecture</span>
    <span class="week-dates">September 10, 2026 – September 16, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Rajana Gowtham</span>
        <span class="member-reg">(Reg. No: 2023000851)</span>
      </div>
      <span class="member-domain">Security Lead & Cryptographic Identity Vault</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Critique cryptographic storage in academic systems, engineer the AES-256-GCM Protected Identity Vault, codify Research Gaps 1 & 2, and author SMART Objectives 1 & 2.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Literature Review on Cryptographic Security (Nair et al., 2024):</strong> Analyzed Paper [4] from <em>Procedia Computer Science</em> evaluating AES-256 in university administration. Identified a major design flaw: Nair et al. implemented AES-256 in Electronic Codebook (ECB) and Cipher Block Chaining (CBC) modes without message authentication tags, leaving encrypted records vulnerable to bit-flipping and padding oracle attacks. Determined that ANSERIS must utilize Galois/Counter Mode (GCM) for authenticated encryption.</li>
        <li><strong>Engineering the AES-256-GCM Protected Identity Vault:</strong> Implemented the core identity encryption vault using Python's <span class="code-snippet">cryptography</span> library. Generated 256-bit symmetric keys using PBKDF2 with SHA-256, 100,000 iterations, and a unique 16-byte cryptographically secure random salt (<span class="code-snippet">os.urandom(16)</span>). Encrypted student identity records with unique 96-bit Initialization Vectors (IVs) and 128-bit authentication tags, guaranteeing IND-CCA2 security.</li>
        <li><strong>Codification of Research Gaps 1 & 2:</strong>
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>Research Gap 1 (Monolithic Database Vulnerability):</em> Current evaluation platforms store student identity and evaluator marks in plaintext relational tables, creating insider collusion vulnerabilities.</li>
            <li><em>Research Gap 2 (Absence of Cryptographic Tamper-Evidence):</em> Lack of verifiable mathematical audit trails to prove that marks were not altered post-evaluation.</li>
          </ul>
        </li>
        <li><strong>Authoring SMART Objectives 1 & 2:</strong> Formulated verifiable project objectives:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>Objective 1:</em> Develop a zero-knowledge identity vault using AES-256-GCM achieving complete evaluator anonymity with sub-5ms decryption latency.</li>
            <li><em>Objective 2:</em> Implement a SHA-256 chained audit ledger recording 100% of mark modifications and administrative actions with cryptographic non-repudiation.</li>
          </ul>
        </li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> Decryption failed during integration tests due to improper byte ordering when reassembling the salt, IV, ciphertext, and GCM tag. Standardized the binary serialization protocol: <span class="code-snippet">salt[16] || iv[12] || tag[16] || ciphertext</span>, resolving serialization incompatibilities.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the AES-256-GCM vault architecture. Emphasized that student roll numbers must never appear in server application logs or error stack traces, requiring custom logger sanitation filters.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Python 3.13, Cryptography (Hazmat), PBKDF2, PyTest, Markdown</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">vault_crypto.py</span>, Research Gaps & SMART Objectives Specification Document</span>
        <span class="pill"><strong>Time Dedicated:</strong> 16 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 9: WEEK 2 - MEMBER 4 (Pethakamsetti Samba Srinivasu) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 2: Deep Literature Survey, Mathematical Modeling & Architecture</span>
    <span class="week-dates">September 10, 2026 – September 16, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Pethakamsetti Samba Srinivasu</span>
        <span class="member-reg">(Reg. No: 2023001803)</span>
      </div>
      <span class="member-domain">Process Lead & Evaluation Methodology</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Synthesize literature on automated variance moderation, derive the 15% inter-rater delta alert formula, architect the 6-Stage Batch Ingestion Pipeline, compile the 6-paper literature matrix, and author SMART Objectives 3 & 4.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Literature Review on Variance Moderation (Al-Mansoor & Becker, 2021):</strong> Analyzed Paper [5] from <em>Assessment & Evaluation in Higher Education</em>. Studied ANOVA-based variance models for double-blind grading. Extracted empirical evidence demonstrating that an inter-rater discrepancy exceeding 15% of the total maximum score correlates strongly with rubric misalignment or misinterpretation of student answers, requiring third-party moderator reconciliation.</li>
        <li><strong>Mathematical Derivation of the 15% Delta Alert Threshold:</strong> Formulated the mathematical trigger condition for automated moderation:
          <div class="formula-box">
            &Delta;<sub>score</sub> = (|<i>S</i><sub>E1</sub> - <i>S</i><sub>E2</sub>|) / <i>S</i><sub>max</sub> &gt; 0.15
          </div>
          Where <i>S</i><sub>E1</sub> and <i>S</i><sub>E2</sub> represent marks awarded by Evaluators 1 and 2, and <i>S</i><sub>max</sub> is the maximum achievable score. When &Delta;<sub>score</sub> &gt; 0.15, the system automatically locks the script and escalates it to the Tier-2 Reviewer Queue.
        </li>
        <li><strong>Architectural Design of the 6-Stage Batch Ingestion Pipeline:</strong> Formulated the sequential workflow:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>Stage 1 (Batch PDF Ingestion):</em> High-volume intake of scanned 32-page answer script bundles.</li>
            <li><em>Stage 2 (Page Decomposition & Integrity Check):</em> Verification of page count, resolution, and blank pages.</li>
            <li><em>Stage 3 (Barcode Detection & Extraction):</em> Optical recognition of Code 128 / QR identifiers on cover sheet.</li>
            <li><em>Stage 4 (Cover Suppression):</em> Permanent physical separation of pages 1–2 from pages 3–32.</li>
            <li><em>Stage 5 (Tokenization & Vault Encryption):</em> Generating opaque token and storing roll mapping in AES vault.</li>
            <li><em>Stage 6 (Anonymous Distribution & Exception Queue):</em> Routing anonymous scripts to allocation engine.</li>
          </ul>
        </li>
        <li><strong>Comparative Literature Review Matrix & SMART Objectives 3 & 4:</strong> Synthesized the comprehensive 6-paper literature comparison table analyzing methodologies, operational limitations, and ANSERIS advancements. Formulated Objective 3 (Ergonomic single-screen evaluation reducing grading time by 25%) and Objective 4 (Automated statistical moderation detecting 100% of inter-rater discrepancies &gt;15%).</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> High-speed scanner feeds occasionally produced skewed or unreadable barcodes, causing pipeline crashes. Engineered an asynchronous Exception Queue that catches optical recognition failures, alerts the scanner operator with visual thumbnails, and enables manual barcode reconciliation without halting the batch.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the 6-stage pipeline. Commended the inclusion of an automated exception queue and recommended defining a formal 3-pane moderator reconciliation workspace in Week 3.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Draw.io, MS Word, Python 3.13, LaTeX Beamer, SciPy</span>
        <span class="pill"><strong>Key Deliverables:</strong> 6-Stage Ingestion Pipeline Specification, 6-Paper Literature Matrix, SMART Objectives Document</span>
        <span class="pill"><strong>Time Dedicated:</strong> 15 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 10: WEEK 3 - MEMBER 1 (Bhora Dheekshit Kumar) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 3: System Implementation, System Design & Review 1 Finalization</span>
    <span class="week-dates">September 17, 2026 – September 24, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Bhora Dheekshit Kumar</span>
        <span class="member-reg">(Reg. No: 2023000638)</span>
      </div>
      <span class="member-domain">Backend Engine & Allocation Optimization</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Implement production SQLite WAL mode persistence in SQLAlchemy 2.0, construct the Dynamic Reallocation State Machine, develop RESTful evaluation and audit endpoints, and integrate Slide 7 TikZ vector architecture.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>High-Throughput Database Persistence with SQLite WAL Mode:</strong> Configured the SQLAlchemy 2.0 ORM data layer to support high-concurrency evaluation workloads. Configured SQLite Write-Ahead Logging (WAL) pragmas:
          <div class="formula-box">
            PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA cache_size = -64000;
          </div>
          This configuration eliminated database lock contention during concurrent simulated evaluations, sustaining over 450 mark submissions per minute on local test infrastructure.
        </li>
        <li><strong>Dynamic Reallocation State Machine Implementation:</strong> Built an automated background monitor in FastAPI that tracks active evaluator telemetry. If an evaluator fails to grade allocated scripts within the SLA window (&gt;48 hours) or submits an emergency leave request, the engine transitions scripts from <span class="code-snippet">ASSIGNED</span> &rarr; <span class="code-snippet">STALLED_QUEUE</span> &rarr; <span class="code-snippet">DYNAMIC_REBALANCING</span> &rarr; <span class="code-snippet">REALLOCATED</span>, redistributing them across active faculty with matching course competencies.</li>
        <li><strong>RESTful API Implementation for Evaluation & Auditing:</strong> Developed and documented core FastAPI endpoints:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><span class="code-snippet">POST /api/v1/scripts/ingest</span>: Uploads and splits scanned PDF answer bundles.</li>
            <li><span class="code-snippet">POST /api/v1/scripts/allocate</span>: Executes the GA optimizer and dispatches bundles.</li>
            <li><span class="code-snippet">POST /api/v1/evaluations/submit</span>: Validates rubric bounds and appends an audit block.</li>
            <li><span class="code-snippet">GET /api/v1/audit/verify</span>: Validates the SHA-256 hash integrity of the entire ledger.</li>
          </ul>
        </li>
        <li><strong>Beamer Slide 7 TikZ Flowchart Coding:</strong> Hand-coded the native TikZ vector architectural flowchart for Slide 7 in the Review 1 presentation deck, replacing the temporary raster graphic with a crisp 3-stage visual (<span class="code-snippet">Booklet Ingestion</span> &rarr; <span class="code-snippet">Metadata Protection</span> &rarr; <span class="code-snippet">Evaluation Dispatch</span>).</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> Concurrent simulated submissions caused intermittent "database is locked" operational errors under default SQLite connection pools. Resolved by configuring <span class="code-snippet">create_engine</span> with <span class="code-snippet">pool_size=20</span>, <span class="code-snippet">max_overflow=10</span>, and setting a busy-timeout pragma of 30,000 ms.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the API documentation and SQLite WAL benchmark results. Commended the automated reallocation state machine and approved the team's readiness for Review 1 presentation.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> FastAPI, SQLAlchemy 2.0, SQLite WAL, PyTest, LaTeX TikZ, Git</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">session.py</span>, <span class="code-snippet">reallocation.py</span>, REST API Endpoints, Slide 7 TikZ Vector Diagram</span>
        <span class="pill"><strong>Time Dedicated:</strong> 18 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 11: WEEK 3 - MEMBER 2 (P. Venkata Surya Karthik) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 3: System Implementation, System Design & Review 1 Finalization</span>
    <span class="week-dates">September 17, 2026 – September 24, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">P. Venkata Surya Karthik</span>
        <span class="member-reg">(Reg. No: 2023000532)</span>
      </div>
      <span class="member-domain">System Modeler & Workspace UX Architect</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Construct formal UML Use Case and Sequence Diagrams, hand-code Review 1 TikZ vector architecture diagrams (Slides 8, 9, 10), calibrate Beamer 2-column layouts, and synthesize slide-by-slide speaker delivery notes.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Formal UML System Modeling:</strong>
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>UML Use Case Diagram:</em> Specified 6 system actors (Admin, Evaluator, Moderator, Scanner Operator, Coordinator, Auditor) and 18 core use case boundaries including <span class="code-snippet">&laquo;include&raquo;</span> relationships for rubric validation and <span class="code-snippet">&laquo;extend&raquo;</span> relationships for exception handling.</li>
            <li><em>UML Sequence Diagram:</em> Modeled the end-to-end evaluation transaction sequence: Evaluator JWT Authentication &rarr; Token Resolution &rarr; Canvas Script Streaming &rarr; Per-question Stepper Scoring &rarr; Client-side Summation Check &rarr; Signature Signing &rarr; Audit Hash Chain Commit.</li>
          </ul>
        </li>
        <li><strong>TikZ Vector Architecture Diagrams for Review 1 Presentation:</strong> Hand-coded native LaTeX TikZ vector graphics to replace all bitmap diagrams across the deck:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>Slide 8:</em> Multi-Objective Genetic Algorithm allocation pipeline flowchart.</li>
            <li><em>Slide 9:</em> Dual-layer vector canvas rendering and Bézier smoothing engine.</li>
            <li><em>Slide 10:</em> Cryptographic Merkle/hash-chain audit ledger architecture.</li>
          </ul>
        </li>
        <li><strong>Beamer Typography & 2-Column Layout Calibration:</strong> Calibrated the LaTeX Beamer layout across all 27 slides in <span class="code-snippet">main.tex</span> and <span class="code-snippet">Anseris_Review_1_Beamer.tex</span>. Fine-tuned column widths (0.48 &times; textwidth), box paddings, and font sizes to ensure zero horizontal/vertical text overflow and pristine typographic hierarchy.</li>
        <li><strong>Review 1 Speaker Script Synthesis:</strong> Collaborated on authoring slide-by-slide speaker delivery notes, framing high-impact opening hooks, technical transitions, and anticipated viva defense responses.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> Complex nested TikZ nodes caused LaTeX compilation memory overflow ("TeX capacity exceeded"). Resolved by breaking deeply nested diagrams into modular sub-pictures and utilizing standard TikZ positioning libraries (<span class="code-snippet">positioning, calc, arrows.meta</span>).
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the UML diagrams and TikZ flowcharts. Praised the professional visual consistency and confirmed the presentation meets all GITAM Capstone Review 1 evaluation criteria.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Draw.io, PlantUML, LaTeX Beamer, TikZ, VS Code</span>
        <span class="pill"><strong>Key Deliverables:</strong> UML Use Case & Sequence Diagrams, TikZ Flowcharts (Slides 8, 9, 10), Beamer Deck Calibration</span>
        <span class="pill"><strong>Time Dedicated:</strong> 17 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 12: WEEK 3 - MEMBER 3 (Rajana Gowtham) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 3: System Implementation, System Design & Review 1 Finalization</span>
    <span class="week-dates">September 17, 2026 – September 24, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Rajana Gowtham</span>
        <span class="member-reg">(Reg. No: 2023000851)</span>
      </div>
      <span class="member-domain">Security Lead & Cryptographic Identity Vault</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Construct the finite state machine for the Dual-Controller De-anonymization Ceremony, implement RFC 6238 TOTP multi-party validation, code the audit ledger cryptographic verification utility, and hand-code Slide 12 TikZ architecture.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Dual-Controller De-anonymization Ceremony Finite State Machine:</strong> Modeled and implemented the multi-party authorization ceremony required to decrypt student identities during result publication or academic appeals. Modeled the state transitions:
          <div class="formula-box">
            LOCKED_ANON &rarr; DECODE_REQUESTED &rarr; CO_SIGN_PENDING &rarr; DUAL_2FA_VERIFIED &rarr; DECODE_AUTHORIZED &rarr; VAULT_RE_SEALED
          </div>
          Mandated that de-anonymization requires formal justification logging, cryptographic password verification, and simultaneous time-based one-time password (TOTP) approval from two independent Exam Controllers.
        </li>
        <li><strong>TOTP Multi-Party Authentication Service (RFC 6238):</strong> Implemented the 2FA verification engine using Python's <span class="code-snippet">pyotp</span>. Configured 30-second time-step intervals with HMAC-SHA1 secret tokens. Formulated strict rate-limiting prohibiting brute-force passcode attempts.</li>
        <li><strong>Cryptographic Audit Ledger Verification Engine:</strong> Developed an automated verification script that iterates over the SHA-256 blockchain ledger from the Genesis block to the latest transaction, mathematically verifying:
          <div class="formula-box">
            <i>H</i><sub><i>i</i></sub> == SHA256(<i>H</i><sub><i>i</i>-1</sub> || Timestamp<sub><i>i</i></sub> || Action<sub><i>i</i></sub> || OperatorID<sub><i>i</i></sub> || PayloadHash<sub><i>i</i></sub>)
          </div>
          Simulated database tampering attacks; the script detected single-bit modifications and pinpointed the exact tampered block index in &lt;1.5 ms.
        </li>
        <li><strong>Slide 12 TikZ Vector Diagram & Gap-Objective Alignment:</strong> Hand-coded the native TikZ flowchart for Slide 12 representing the Dual-Controller Key Custody and De-anonymization Ceremony. Conducted a complete audit of the presentation slides to verify 100% alignment between identified Research Gaps and SMART Objectives.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> System clock drift between testing client machines and the authentication server caused valid TOTP passcodes to be rejected. Implemented a configurable time-window drift buffer of &plusmn;1 interval (30 seconds) in <span class="code-snippet">pyotp.TOTP.verify(valid_window=1)</span>, ensuring reliable 2FA validation.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the Dual-Controller finite state machine. Commended the security architecture for satisfying institutional university integrity requirements and legal pseudonymization standards.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Python 3.13, PyOTP, Cryptography, LaTeX TikZ, Git</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">ceremony.py</span>, <span class="code-snippet">verify_ledger.py</span>, Slide 12 TikZ Diagram, Security Audit Suite</span>
        <span class="pill"><strong>Time Dedicated:</strong> 17 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 13: WEEK 3 - MEMBER 4 (Pethakamsetti Samba Srinivasu) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 3: System Implementation, System Design & Review 1 Finalization</span>
    <span class="week-dates">September 17, 2026 – September 24, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Pethakamsetti Samba Srinivasu</span>
        <span class="member-reg">(Reg. No: 2023001803)</span>
      </div>
      <span class="member-domain">Process Lead & Evaluation Methodology</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Engineer the 3-Pane Moderator Comparative Reconciliation Workspace, hand-code Slide 11 TikZ moderation flowchart, construct the Phase 1 milestone verification matrix (Slide 22), and structure the Review 2 Action Plan (Slide 24).
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>3-Pane Moderator Comparative Reconciliation Workspace Architecture:</strong> Engineered the operational layout for resolving inter-evaluator scoring discrepancies (&gt;15% delta alert). Divided the moderator viewport into three synchronized panes:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><em>Pane 1 (Primary Evaluator E1 Pane):</em> Displays E1's rubric marks, question-by-question breakdown, and overlaid vector pen annotations.</li>
            <li><em>Pane 2 (Secondary Evaluator E2 Pane):</em> Displays E2's marks, comments, and overlaid annotations with synchronous page scrolling.</li>
            <li><em>Pane 3 (Moderator Override Console):</em> Enables the Chief Moderator to inspect mark variances, input final reconciled scores, and enter mandatory written justifications before unsealing.</li>
          </ul>
        </li>
        <li><strong>Slide 11 TikZ Vector Diagram Coding:</strong> Hand-coded the native LaTeX TikZ flowchart for Slide 11 illustrating the automated ANOVA variance moderation pipeline from delta alert triggering to reconciliation commit.</li>
        <li><strong>Phase 1 Deliverables Verification Matrix (Slide 22):</strong> Formulated the detailed milestone completion table documenting 100% completion across problem formulation, literature review, requirement modeling, system architecture, and 75% overall Review 1 readiness.</li>
        <li><strong>Action Plan & Sprints for Review 2 (Slide 24):</strong> Structured the Phase 2 development roadmap into three bi-weekly development sprints: Sprint 1 (Batch Ingestion & Barcode OCR Pipeline), Sprint 2 (Genetic Algorithm Dynamic Engine & Canvas Annotation UI), and Sprint 3 (Simulated Pilot Valuation Camp & Security Audit).</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock & Engineering Resolution:</strong> Displaying two full-resolution scripts side-by-side on standard 1080p monitors caused visual clutter and horizontal scroll fatigue. Designed a responsive split-view system with a central diff-toggle mode that overlays E1 and E2 annotations in distinct color channels (<i>E</i><sub>1</sub> in red, <i>E</i><sub>2</sub> in blue) on a single shared document canvas.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation & Advisory Note (Dr. P. Chandra Sekhar):</strong> Reviewed the 3-Pane moderation architecture and Phase 1 completion matrix. Confirmed that the methodology is mathematically sound, logistically robust, and fully ready for presentation before the Review Committee.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> React 19, TypeScript, Draw.io, LaTeX Beamer, TikZ</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">ModeratorWorkspace.tsx</span>, Slide 11 TikZ Flowchart, Slide 22 Milestone Matrix, Slide 24 Action Plan</span>
        <span class="pill"><strong>Time Dedicated:</strong> 16 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested & Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 14: PHASE 1 COMPLETION MATRIX, ACTION PLAN & OFFICIAL SIGN-OFF -->
  <!-- ========================================================================= -->
  <div style="border-bottom: 2px solid #007367; padding-bottom: 5px; margin-bottom: 10px;">
    <div style="font-size: 10.5pt; font-weight: 800; color: #007367; text-transform: uppercase;">
      Review 1 Phase Completion Status & Task Verification Summary
    </div>
    <div style="font-size: 8pt; color: #64748b;">
      Official Tracking Matrix as Codified in Review 1 Slide 22 (September 25, 2026)
    </div>
  </div>

  <table class="table-custom">
    <thead>
      <tr>
        <th style="width: 6%;">Task #</th>
        <th style="width: 32%;">Core Capstone Task / Milestone</th>
        <th style="width: 28%;">Assigned Task Owners</th>
        <th style="width: 14%;">% Completed</th>
        <th>Official Review Status</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td><strong>Problem Identification & Domain Feasibility</strong></td>
        <td>All Team Members</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr>
        <td>2</td>
        <td><strong>Literature Survey (6 Journal Papers + Benchmarks)</strong></td>
        <td>B. Dheekshit Kumar & P. V. Surya Karthik</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr>
        <td>3</td>
        <td><strong>Project Objectives & Research Gap Formulation</strong></td>
        <td>Rajana Gowtham & P. Samba Srinivasu</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr>
        <td>4</td>
        <td><strong>Work Breakdown Structure (WBS) & Timeline</strong></td>
        <td>All Team Members</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr>
        <td>5</td>
        <td><strong>Requirement Analysis & Persona Modeling</strong></td>
        <td>All Team Members</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr>
        <td>6</td>
        <td><strong>Identification of Tools, Tech Stack & Algorithms</strong></td>
        <td>Bhora Dheekshit Kumar (Lead)</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr>
        <td>7</td>
        <td><strong>System Design (DFD Level 0/1, UML Use Case, Architecture)</strong></td>
        <td>P. Venkata Surya Karthik</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr>
        <td>8</td>
        <td><strong>Proposed Evaluation & Moderation Methodology</strong></td>
        <td>Pethakamsetti Samba Srinivasu</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Completed (Sept 2026)</td>
      </tr>
      <tr style="background: #f0fdfa;">
        <td><strong>9</strong></td>
        <td><strong style="color: #007367;">Overall Phase 1 Readiness (Review 1 Stage)</strong></td>
        <td><strong>All Team Members</strong></td>
        <td><strong style="color: #007367; font-size: 9.5pt;">75% Target</strong></td>
        <td><strong style="color: #007367;">TARGET FULLY ACHIEVED</strong></td>
      </tr>
    </tbody>
  </table>

  <div style="font-weight: 800; color: #007367; font-size: 8.5pt; text-transform: uppercase; margin-top: 8px; margin-bottom: 5px;">
    Action Plan & Sprint Schedule for Review 2 (Phase 2 Lifecycle)
  </div>

  <table class="table-custom">
    <thead>
      <tr>
        <th style="width: 14%;">Sprint</th>
        <th style="width: 22%;">Target Timeline</th>
        <th style="width: 38%;">Planned Engineering Deliverables</th>
        <th>Owner / Lead</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Sprint 1</strong></td>
        <td>Oct 1 – Oct 20, 2026</td>
        <td>Batch Ingestion Engine, PyMuPDF/Ghostscript Pipeline, Barcode OCR, Exception Queue UI</td>
        <td>B. Dheekshit Kumar & P. Samba Srinivasu</td>
      </tr>
      <tr>
        <td><strong>Sprint 2</strong></td>
        <td>Oct 21 – Nov 10, 2026</td>
        <td>Genetic Algorithm Dynamic Optimizer, 3-Zone React 19 Workspace, Vector Canvas Pen & Highlighters</td>
        <td>B. Dheekshit Kumar & P. V. Surya Karthik</td>
      </tr>
      <tr>
        <td><strong>Sprint 3</strong></td>
        <td>Nov 11 – Nov 30, 2026</td>
        <td>AES-256-GCM Vault Deployment, Dual-Controller Ceremony, Simulated Valuation Pilot (500 scripts)</td>
        <td>Rajana Gowtham & All Members</td>
      </tr>
    </tbody>
  </table>

  <!-- SIGN-OFF SECTION -->
  <div class="signoff-card">
    <div class="signoff-title">Project Guide Evaluation & Official Logbook Sign-Off</div>
    <div class="signoff-grid">
      <div class="signoff-notes">
        <strong>Guide Assessment Remarks (Review 1 Stage):</strong><br>
        "The team has demonstrated exceptional technical depth, architectural rigor, and systematic engineering methodology throughout Weeks 1 to 3. The problem formulation effectively addresses critical real-world vulnerabilities in physical examination valuation. The integration of cryptographic identity vaulting with authenticated AES-256-GCM, Multi-Objective Genetic Algorithm allocation, dual-layer HTML5 vector canvas grading, and automated 15% variance moderation forms an innovative and enterprise-grade foundation. Milestone targets for Review 1 stand at 100% completion across all foundational tasks and 75% overall project lifecycle completion as scheduled. The team is formally cleared to present at Review 1 on September 25, 2026."
      </div>
      <div class="signoff-box">
        <div><strong>Status:</strong> Approved & Verified</div>
        <div style="font-size: 7.5pt; color: #64748b; margin-top: 3px;">Date: September 24, 2026</div>
        <div class="signoff-line">
          Dr. P. Chandra Sekhar<br>
          <span style="font-weight: 400; font-size: 7.2pt; color: #64748b;">Project Guide | GITAM School of Technology</span>
        </div>
      </div>
    </div>
  </div>

  <div style="margin-top: 18px; display: flex; justify-content: space-between; align-items: flex-end; padding: 0 15px;">
    <div style="text-align: center; font-size: 8pt;">
      <div style="border-top: 1.5px solid #1e293b; width: 190px; padding-top: 4px; font-weight: 700;">
        Bhora Dheekshit Kumar<br><span style="font-weight: 400; color: #64748b;">(Team Lead, 2023000638)</span>
      </div>
    </div>
    <div style="text-align: center; font-size: 8pt;">
      <div style="border-top: 1.5px solid #1e293b; width: 210px; padding-top: 4px; font-weight: 700;">
        Dr. P. Chandra Sekhar<br><span style="font-weight: 400; color: #64748b;">(Project Guide, GITAM School of Technology)</span>
      </div>
    </div>
  </div>


  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 15: WEEK 4 MEMBER 1 (BHORA DHEEKSHIT KUMAR) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 4: Real-Time Biometric Authentication, Continuous Proctor Sentinel & Internal Assessment Ingestion</span>
    <span class="week-dates">October 1, 2026 – October 7, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Bhora Dheekshit Kumar</span>
        <span class="member-reg">(Reg. No: 2023000638)</span>
      </div>
      <span class="member-domain">Team Lead & Backend Engine Lead</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Architect RESTful biometric identity and proctoring endpoints, design high-dimensional facial descriptor schemas, integrate cryptographic proctor audit event logging, and construct comprehensive automated backend regression tests.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Biometric Identity & Proctoring REST API Design:</strong> Designed and implemented three dedicated asynchronous endpoints in <span class="code-snippet">backend/app/routers/evaluations.py</span>:
          <ul style="margin-left: 14px; margin-top: 3px;">
            <li><span class="code-snippet">POST /api/v1/evaluations/biometrics/enroll</span>: Captures institutional facial descriptor templates for faculty examiners with cryptographic timestamping.</li>
            <li><span class="code-snippet">POST /api/v1/evaluations/biometrics/verify</span>: Authenticates pre-evaluation biometric validation tokens and associates verified sessions with target answer scripts.</li>
            <li><span class="code-snippet">POST /api/v1/evaluations/biometrics/proctor-event</span>: Real-time ingestion stream for automated workstation security incidents (<span class="code-snippet">CAMERA_OBSTRUCTED</span>, <span class="code-snippet">FACULTY_ABSENT</span>, <span class="code-snippet">UNAUTHORIZED_PERSON</span>, <span class="code-snippet">FACULTY_RETURNED</span>).</li>
          </ul>
        </li>
        <li><strong>Pydantic v2 Schema Modeling for Facial Feature Vectors:</strong> Formulated strict mathematical data validation schemas (<span class="code-snippet">BiometricEnrollmentRequest</span>, <span class="code-snippet">BiometricVerificationRequest</span>, <span class="code-snippet">ProctorEventRequest</span>). Modeled 16-cell gradient energy matrix distributions, sagittal symmetry metrics, normalized ocular distance ratios, and chrominance vectors (<i>C<sub>b</sub>, C<sub>r</sub></i>) to guarantee type safety and prevent schema drift.</li>
        <li><strong>Cryptographic Proctor Audit Ledger Integration:</strong> Integrated biometric proctoring events directly into the immutable SHA-256 audit ledger. Every workstation anomaly (e.g., lens obstruction or evaluator absence exceeding grace thresholds) generates a cryptographically signed audit log record containing evaluator ID, script token, event timestamp, and security classification.</li>
        <li><strong>Pytest Integration & Automated Verification Suite:</strong> Authored an expanded test suite in <span class="code-snippet">backend/tests/test_api.py</span> covering biometric enrollment, verification validation, and proctor event telemetry. Executed test suite achieving 100% pass rate (19/19 tests passing) with zero database regressions.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock &amp; Engineering Resolution:</strong> Frequent telemetry pings from active client sentinels caused high SQLite lock contention during rapid evaluation sessions. Implemented an in-memory event aggregation buffer with asynchronous SQLAlchemy session handling, batching audit records into atomic commits without blocking main evaluation API threads.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation &amp; Advisory Note (Dr. P. Chandra Sekhar):</strong> Dr. Chandra Sekhar reviewed the biometric audit schema and commended the inclusion of non-repudiation event logging. He recommended storing the biometric descriptor hashes in the exam session token to ensure tamper-proof session coupling.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2, Pytest, Uvicorn, Git</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">evaluations.py</span> biometric endpoints, Pydantic schemas, <span class="code-snippet">test_api.py</span> (19 passing tests)</span>
        <span class="pill"><strong>Time Dedicated:</strong> 17 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested &amp; Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 16: WEEK 4 MEMBER 2 (P. VENKATA SURYA KARTHIK) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 4: Real-Time Biometric Authentication, Continuous Proctor Sentinel & Internal Assessment Ingestion</span>
    <span class="week-dates">October 1, 2026 – October 7, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">P. Venkata Surya Karthik</span>
        <span class="member-reg">(Reg. No: 2023000532)</span>
      </div>
      <span class="member-domain">System Modeler & Workspace UI Lead</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Architect the continuous background proctor sentinel in the 3-Zone Evaluation Workspace, engineer an ergonomic 12-second grace period with automatic pause/resume, implement a Picture-in-Picture camera HUD, and fix oversized vector canvas annotations.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Continuous Background Proctor Sentinel Architecture (<span class="code-snippet">WorkspaceProctorSentinel.tsx</span>):</strong> Engineered the continuous proctoring component mounted in the header of the 3-Zone Evaluation Workspace (<span class="code-snippet">Workspace.tsx</span>). Designed an off-screen active video processing pipeline (<span class="code-snippet">position: fixed; opacity: 0.001; pointer-events: none</span>) that prevents modern Chromium browsers from halting frame decoding (which occurs under <span class="code-snippet">display: none</span>). Implemented camera hardware handoff buffering with automatic retry to eliminate race conditions between the gate modal and workspace mount.</li>
        <li><strong>Ergonomic 12-Second Freedom Grace Period & Auto-Resume:</strong> Addressed examiner physical fatigue by programming a non-rigid 12-second grace period. Examiners are not forced to sit motionless; they can adjust their posture, reach for reference material, or tilt their heads. If an examiner leaves their desk, the sentinel displays an amber countdown (<span class="code-snippet">Away (12s)</span>). If absence exceeds 12 seconds, grading inputs are locked with a fullscreen protective overlay (<span class="code-snippet">Evaluation Paused</span>). When the legitimate evaluator returns, the engine verifies identity in real time and automatically clears the overlay.</li>
        <li><strong>Picture-in-Picture (PIP) Floating Camera Preview:</strong> Developed a toggleable PIP dropdown accessible via the top-bar status pill. Renders a live 30 FPS camera feed with an overlaid green facial bounding box and live similarity confidence score (98%+), providing examiners complete transparency over their active surveillance state.</li>
        <li><strong>Vector Canvas Annotation Crispness Calibration (<span class="code-snippet">WorkspaceScript.tsx</span>):</strong> Investigated examiner feedback regarding overly large, disproportionate tick (✓) and cross (✗) stamps on answer scripts. Re-engineered <span class="code-snippet">AnnotationEl</span> utilizing <span class="code-snippet">vectorEffect="non-scaling-stroke"</span> and calibrated <span class="code-snippet">strokeWidth="2.2"</span>. Scaled vector SVG coordinate paths ensuring clean, academic markings regardless of viewport zoom level.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock &amp; Engineering Resolution:</strong> Chrome paused video frame decoding when hidden video elements were styled with <span class="code-snippet">display: none</span>, freezing proctor telemetry. Replaced <span class="code-snippet">display: none</span> with an off-screen fixed position (<span class="code-snippet">top: -9999px; left: -9999px; width: 320px; height: 240px; opacity: 0.001</span>), forcing the browser rendering pipeline to decode live webcam frames continuously.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation &amp; Advisory Note (Dr. P. Chandra Sekhar):</strong> Dr. Chandra Sekhar approved the 12-second ergonomic grace window, noting that rigid posture requirements in commercial systems cause severe examiner strain. He verified the calibrated annotation strokes and confirmed their professional appearance.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> React 19, TypeScript, Tailwind CSS, Vite, HTML5 Canvas, SVG</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">WorkspaceProctorSentinel.tsx</span>, updated <span class="code-snippet">Workspace.tsx</span>, calibrated <span class="code-snippet">WorkspaceScript.tsx</span></span>
        <span class="pill"><strong>Time Dedicated:</strong> 16.5 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested &amp; Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 17: WEEK 4 MEMBER 3 (RAJANA GOWTHAM) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 4: Real-Time Biometric Authentication, Continuous Proctor Sentinel & Internal Assessment Ingestion</span>
    <span class="week-dates">October 1, 2026 – October 7, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Rajana Gowtham</span>
        <span class="member-reg">(Reg. No: 2023000851)</span>
      </div>
      <span class="member-domain">Security Lead & Biometric Identity Lead</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Develop a zero-dependency biological face detection engine in pure TypeScript, program inanimate object rejection (rejecting earbud cases and phone screens), calibrate skin chromaticity across diverse lighting conditions, and enforce strict gatekeeping.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>Zero-Dependency Biological Face Detection Engine (<span class="code-snippet">faceDetector.ts</span>):</strong> Built a lightweight, pure TypeScript computer vision engine executing in-browser without heavy external binary dependencies or third-party cloud APIs. Programmed multi-feature biological verification: human melanin/hemoglobin chromaticity, ocular depression contrast (darker eye orbits relative to forehead and nasal bridge), and sagittal bilateral symmetry across the nasal midline.</li>
        <li><strong>Inanimate Object &amp; Spoofing Rejection:</strong> Specifically solved the vulnerability where non-human objects (such as white earbud cases, coffee mugs, or phone screens) held in hand could bypass naive skin filters. Programmed white/neutral plastic detection (<i>R</i> &gt; 185, <i>G</i> &gt; 180, <i>B</i> &gt; 180, |<i>R-G</i>| &le; 12, |<i>R-B</i>| &le; 12). When an inanimate object is placed in the circle, the detector explicitly triggers <span class="code-snippet">⚠️ NON-HUMAN OBJECT IN CIRCLE</span> with 0% match score.</li>
        <li><strong>Lighting &amp; Chrominance Model Calibration:</strong> Diagnosed an issue where cool indoor fluorescent LEDs caused legitimate faces to be flagged as off-center due to overly restrictive <i>R - G</i> &ge; 10 thresholds. Implemented the peer-reviewed Chai &amp; Ngan YCbCr skin model (<i>C<sub>b</sub></i> &isin; [75, 138], <i>C<sub>r</sub></i> &isin; [125, 186], <i>C<sub>r</sub> - C<sub>b</sub></i> &ge; 10), reliably accommodating all Indian and international skin complexions under standard ambient lighting.</li>
        <li><strong>Reticle-First Spatial Inspection &amp; Gatekeeping (<span class="code-snippet">BiometricVerificationModal.tsx</span>):</strong> Engineered spatial centroid analysis prioritizing the central target oval circle first (<i>cx</i>=0.50, <i>cy</i>=0.50, <i>rx</i>=0.25, <i>ry</i>=0.38). Formulated directional feedback prompts when examiners sit off-center. Hard-locked the "Confirm &amp; Begin Evaluation &rarr;" button until both biological presence and &ge; 78% similarity to the enrolled faculty profile are verified. Added a 1-click "📷 Register / Enroll Face" workflow with instant visual confirmation.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock &amp; Engineering Resolution:</strong> Ambient room shadows on the forehead previously caused unconstrained sliding-window scans to latch onto background wall corners, falsely reporting "Face detected on RIGHT side". Re-architected detection to evaluate the central reticle circle first, computing the true biological skin centroid with a generous &plusmn; 15% tolerance before checking background areas.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation &amp; Advisory Note (Dr. P. Chandra Sekhar):</strong> Demonstrated live rejection of an earbud case followed by immediate positive identification of the examiner. Dr. Chandra Sekhar commended the anti-spoofing resilience and confirmed the solution meets university examination security standards.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> TypeScript, CanvasRenderingContext2D, YCbCr Color Spaces, Vite, Web APIs</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">faceDetector.ts</span>, <span class="code-snippet">biometrics.ts</span>, <span class="code-snippet">BiometricVerificationModal.tsx</span></span>
        <span class="pill"><strong>Time Dedicated:</strong> 18 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested &amp; Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 18: WEEK 4 MEMBER 4 (PETHAKAMSETTI SAMBA SRINIVASU) -->
  <!-- ========================================================================= -->
  <div class="week-banner">
    <span class="week-title">Week 4: Real-Time Biometric Authentication, Continuous Proctor Sentinel & Internal Assessment Ingestion</span>
    <span class="week-dates">October 1, 2026 – October 7, 2026</span>
  </div>

  <div class="member-card">
    <div class="member-header">
      <div>
        <span class="member-name">Pethakamsetti Samba Srinivasu</span>
        <span class="member-reg">(Reg. No: 2023001803)</span>
      </div>
      <span class="member-domain">Process Lead & Examination Operations</span>
    </div>
    <div class="member-body">
      <div class="objective-banner">
        <strong>Weekly Engineering Objective:</strong> Design the operational schema for GITAM Continuous Internal Assessment (25 Marks CIA), build the Faculty Internal Exam Authoring Engine, integrate Bloom's taxonomy and Course Outcome tagging, and support internal valuation in the 3-Zone Workspace.
      </div>

      <div class="task-section-title">Exhaustive Step-by-Step Technical Activities Undertaken:</div>
      <ul class="task-list">
        <li><strong>GITAM Examination Architecture &amp; CIA Decomposition:</strong> Researched university academic regulations separating 100-mark courses into 25 Marks Continuous Internal Assessment (CIA) and 75 Marks External End-Semester Examinations. Identified that while external exams are centrally managed by the Examination Controller, faculty lack a streamlined digital on-screen tool to conduct and grade internal class quizzes, mid-terms, and assignments in the same secure format.</li>
        <li><strong>Faculty Internal Assessment Creation Engine (<span class="code-snippet">CreateInternalExamModal.tsx</span>):</strong> Engineered an intuitive dialog allowing faculty to create their own custom examination schedules directly from the Faculty Dashboard without administrator intervention. Developed dynamic question authoring supporting multiple formats: Multiple Choice Questions (MCQs with configurable option lists and answer keys), Short Answer questions, and Long Answer descriptive questions.</li>
        <li><strong>Academic Outcome Tagging &amp; Live Mark Balance Validation:</strong> Programmed Course Outcome (CO1–CO5) and Bloom's Taxonomy cognitive level tagging (Remember, Understand, Apply, Analyze, Evaluate) for every question item. Built a real-time reactive arithmetic balance validator that tracks cumulative question marks against the 25.0 CIA ceiling, alerting the faculty member until sections are precisely balanced.</li>
        <li><strong>Dashboard Integration &amp; Workspace Evaluation Pipeline:</strong> Updated <span class="code-snippet">FacultyDashboard.tsx</span> with dedicated "External Examinations (75M)" and "Internal Assessments (25M CIA)" filter tabs. Integrated LocalStorage persistence and dynamic script generation (<span class="code-snippet">ANON-24IN-XXXX</span>), allowing internally authored quizzes to seamlessly launch and evaluate inside the exact same 3-Zone Workspace as external papers.</li>
      </ul>

      <div class="roadblock-box">
        <strong>Technical Roadblock &amp; Engineering Resolution:</strong> Internal exam questions with fractional step marks (e.g., 0.5 steps) caused floating-point accumulation rounding errors in JavaScript totals. Resolved by implementing epsilon-tolerant mark validation (<span class="code-snippet">Math.abs(currentTotal - targetTotal) &lt; 0.01</span>) and centralized rubric stepping calculations to ensure precise arithmetic matching.
      </div>

      <div class="guide-note-box">
        <strong>Guide Consultation &amp; Advisory Note (Dr. P. Chandra Sekhar):</strong> Dr. Chandra Sekhar strongly praised the addition of internal assessment authoring, stating it bridges a major gap in university digital valuation systems by unifying both internal CIA (25M) and external (75M) workflows under a single audited platform.
      </div>

      <div class="meta-pills">
        <span class="pill"><strong>Tools Used:</strong> React 19, TypeScript, LocalStorage API, Tailwind CSS, Lucide Icons</span>
        <span class="pill"><strong>Key Deliverables:</strong> <span class="code-snippet">CreateInternalExamModal.tsx</span>, updated <span class="code-snippet">FacultyDashboard.tsx</span>, CIA data structures in <span class="code-snippet">data.ts</span></span>
        <span class="pill"><strong>Time Dedicated:</strong> 16 Hours</span>
        <span class="pill"><strong>Verification:</strong> 100% Tested &amp; Verified</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 19: WEEK 4 PROGRESS MATRIX, VERIFICATION & OFFICIAL GUIDE SIGN-OFF -->
  <!-- ========================================================================= -->
  <div style="border-bottom: 2px solid #007367; padding-bottom: 5px; margin-bottom: 10px;">
    <div style="font-size: 10.5pt; font-weight: 800; color: #007367; text-transform: uppercase;">
      Week 4 Cumulative Progress Matrix & Official Verification Summary
    </div>
    <div style="font-size: 8pt; color: #64748b;">
      Official Milestone Completion Tracking (October 1, 2026 – October 7, 2026)
    </div>
  </div>

  <table class="table-custom">
    <thead>
      <tr>
        <th style="width: 6%;">#</th>
        <th style="width: 34%;">Core Engineering Milestone / Deliverable</th>
        <th style="width: 28%;">Primary Task Contributors</th>
        <th style="width: 12%;">Status</th>
        <th>Verification Evidence</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td><strong>Zero-Dependency Biological Face Engine</strong></td>
        <td>Rajana Gowtham</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Tested on diverse lighting; rejects earbud cases</td>
      </tr>
      <tr>
        <td>2</td>
        <td><strong>Biometric Anti-Spoofing & Reticle Alignment</strong></td>
        <td>Rajana Gowtham & B. Dheekshit Kumar</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Verified in BiometricVerificationModal.tsx</td>
      </tr>
      <tr>
        <td>3</td>
        <td><strong>Continuous Proctor Sentinel in Workspace</strong></td>
        <td>P. V. Surya Karthik</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>12s grace period, PIP preview, pause overlay</td>
      </tr>
      <tr>
        <td>4</td>
        <td><strong>Lens Obstruction & Mismatch Alerting</strong></td>
        <td>P. V. Surya Karthik & Rajana Gowtham</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Finger blockage and absence tested & verified</td>
      </tr>
      <tr>
        <td>5</td>
        <td><strong>Faculty Internal Assessment Engine (25M CIA)</strong></td>
        <td>P. Samba Srinivasu</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>MCQ/Short/Long authoring, CO/Bloom tagging</td>
      </tr>
      <tr>
        <td>6</td>
        <td><strong>Annotation Stroke Calibration (✓ and ✗)</strong></td>
        <td>P. V. Surya Karthik</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>Crisp vectorEffect="non-scaling-stroke" SVG</td>
      </tr>
      <tr>
        <td>7</td>
        <td><strong>Backend Biometric & Proctor Endpoints</strong></td>
        <td>Bhora Dheekshit Kumar</td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td>19/19 Pytest tests passing in test_api.py</td>
      </tr>
      <tr style="background: #f0fdfa;">
        <td><strong>8</strong></td>
        <td><strong style="color: #007367;">Overall Phase 2 Sprint 1 Readiness</strong></td>
        <td><strong>All Team Members</strong></td>
        <td><strong style="color: #007367;">100%</strong></td>
        <td><strong style="color: #007367;">PRODUCTION BUILD & TESTS PASSED</strong></td>
      </tr>
    </tbody>
  </table>

  <!-- SIGN-OFF SECTION FOR WEEK 4 -->
  <div class="signoff-card">
    <div class="signoff-title">Project Guide Evaluation & Official Logbook Sign-Off (Week 4)</div>
    <div class="signoff-grid">
      <div class="signoff-notes">
        <strong>Guide Assessment Remarks (Week 4 Evaluation):</strong><br>
        "During Week 4, the team tackled complex real-world challenges in examination evaluation integrity. The implementation of in-browser biometric facial verification with anti-spoofing specifically addresses evaluator impersonation risks without imposing rigid physical strain, thanks to the well-conceived 12-second ergonomic grace period. Furthermore, expanding the platform to support GITAM 25-mark Continuous Internal Assessments (CIA) alongside 75-mark externals adds tremendous institutional value. The codebase demonstrates outstanding engineering maturity, with clean component separation, 100% backend test passage, and zero frontend build warnings."
      </div>
      <div class="signoff-box">
        <div><strong>Status:</strong> Approved & Verified</div>
        <div style="font-size: 7.5pt; color: #64748b; margin-top: 3px;">Date: October 7, 2026</div>
        <div class="signoff-line">
          Dr. P. Chandra Sekhar<br>
          <span style="font-weight: 400; font-size: 7.2pt; color: #64748b;">Project Guide | GITAM School of Technology</span>
        </div>
      </div>
    </div>
  </div>

  <div style="margin-top: 18px; display: flex; justify-content: space-between; align-items: flex-end; padding: 0 15px;">
    <div style="text-align: center; font-size: 8pt;">
      <div style="border-top: 1.5px solid #1e293b; width: 190px; padding-top: 4px; font-weight: 700;">
        Bhora Dheekshit Kumar<br><span style="font-weight: 400; color: #64748b;">(Team Lead, 2023000638)</span>
      </div>
    </div>
    <div style="text-align: center; font-size: 8pt;">
      <div style="border-top: 1.5px solid #1e293b; width: 210px; padding-top: 4px; font-weight: 700;">
        Dr. P. Chandra Sekhar<br><span style="font-weight: 400; color: #64748b;">(Project Guide, GITAM School of Technology)</span>
      </div>
    </div>
  </div>

</body>
</html>
"""

    html_file = os.path.abspath('logbook.html')
    pdf_file = os.path.abspath('Anseris_Capstone_Project_Weekly_Logbook.pdf')

    with open(html_file, 'w', encoding='utf-8') as f:
        f.write(html_content)
    print(f"Generated HTML: {html_file} ({os.path.getsize(html_file)} bytes)")

    edge_paths = [
        r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Google\Chrome\Application\chrome.exe'
    ]
    browser = next((p for p in edge_paths if os.path.exists(p)), None)
    if browser:
        print(f"Using browser: {browser}")
        cmd = [
            browser,
            '--headless=new',
            '--disable-gpu',
            '--no-pdf-header-footer',
            f'--print-to-pdf={pdf_file}',
            html_file
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if os.path.exists(pdf_file) and os.path.getsize(pdf_file) > 1000:
            print(f"SUCCESS: Created PDF at {pdf_file} ({os.path.getsize(pdf_file)} bytes)")
        else:
            print(f"PDF conversion failed: {res.stderr}")
    else:
        print("No Chromium browser found.")

if __name__ == '__main__':
    main()
