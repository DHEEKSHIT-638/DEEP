"""
generate_poster_pdf.py - Renders a publication-grade, print-ready A3 portrait PDF
of the Anseris Capstone Project Poster matching the official template.
"""

import os
import sys
import base64
import subprocess
from pathlib import Path

ROOT_DIR = Path(r"c:\Users\LENOVO\Downloads\Capstone_Project")
PDF_OUT_PROJECT = ROOT_DIR / "Anseris_Project_Poster.pdf"
PDF_OUT_DOWNLOADS = Path(r"c:\Users\LENOVO\Downloads\Anseris_Project_Poster.pdf")

def get_base64_img(img_path):
    if os.path.exists(img_path):
        with open(img_path, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")
    return ""

def main():
    logo_b64 = get_base64_img(ROOT_DIR / "gitam_logo.png")
    diag_b64 = get_base64_img(ROOT_DIR / "images_generated" / "diagram_proposed_methodology.png")
    arch_b64 = get_base64_img(ROOT_DIR / "images_generated" / "diagram_system_architecture.png")

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>ANSERIS - Capstone Project Poster (A3 Portrait)</title>
<style>
  @page {{
    size: 297mm 420mm; /* A3 Portrait */
    margin: 10mm 12mm 10mm 12mm;
  }}
  * {{
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }}
  body {{
    font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #1e293b;
    background: #ffffff;
    width: 273mm;
    height: 400mm;
    position: relative;
    font-size: 11pt;
    line-height: 1.38;
  }}

  /* HEADER BLOCK */
  .header-container {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2.5px solid #007367;
    padding-bottom: 8mm;
    margin-bottom: 6mm;
  }}
  .header-left {{
    flex: 1;
    padding-right: 15mm;
  }}
  .project-title {{
    font-size: 21pt;
    font-weight: 800;
    color: #007367;
    line-height: 1.22;
    margin-bottom: 3mm;
    letter-spacing: -0.2px;
  }}
  .project-subtitle {{
    font-size: 13pt;
    font-weight: 700;
    color: #334155;
    margin-bottom: 3.5mm;
  }}
  .meta-row {{
    display: flex;
    flex-direction: column;
    gap: 1.5mm;
    font-size: 10pt;
  }}
  .meta-item {{
    color: #475569;
  }}
  .meta-item strong {{
    color: #007367;
  }}
  .header-logo {{
    width: 65mm;
    text-align: right;
  }}
  .header-logo img {{
    max-width: 100%;
    height: auto;
  }}

  /* TWO COLUMN LAYOUT */
  .poster-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 8mm;
    height: 345mm;
  }}
  .column {{
    display: flex;
    flex-direction: column;
    gap: 5mm;
  }}

  /* SECTION BOXES */
  .section-card {{
    background: #ffffff;
    border: 1.2px solid #cbd5e1;
    border-radius: 4px;
    padding: 3.8mm 4.5mm;
  }}
  .section-header {{
    font-size: 12pt;
    font-weight: 800;
    color: #007367;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    border-bottom: 1.5px solid #007367;
    padding-bottom: 1.5mm;
    margin-bottom: 2.5mm;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }}
  .section-content {{
    font-size: 9.8pt;
    color: #334155;
    text-align: justify;
    line-height: 1.35;
  }}
  .section-content p {{
    margin-bottom: 2mm;
  }}
  .section-content strong {{
    color: #0f172a;
  }}

  /* BULLETS & TABLES */
  ul.clean-list {{
    list-style: none;
    padding-left: 0;
  }}
  ul.clean-list li {{
    position: relative;
    padding-left: 4.5mm;
    margin-bottom: 1.8mm;
    font-size: 9.5pt;
    line-height: 1.32;
  }}
  ul.clean-list li::before {{
    content: "•";
    position: absolute;
    left: 0.5mm;
    color: #007367;
    font-weight: bold;
    font-size: 11pt;
  }}

  /* DIAGRAM IMAGE */
  .diagram-frame {{
    width: 100%;
    margin-top: 2mm;
    border: 1px solid #e2e8f0;
    border-radius: 4px;
    overflow: hidden;
  }}
  .diagram-frame img {{
    width: 100%;
    display: block;
  }}

  /* FOOTER */
  .poster-footer {{
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #cbd5e1;
    padding-top: 2mm;
    font-size: 8.5pt;
    color: #64748b;
  }}
</style>
</head>
<body>

  <!-- HEADER -->
  <div class="header-container">
    <div class="header-left">
      <div class="project-title">ANSERIS: Secure & Centralized Digital Examination Evaluation Platform</div>
      <div class="project-subtitle">With Barcode Anonymization, Role-Differentiated Portals & Dynamic Workload Allocation</div>
      <div class="meta-row">
        <div class="meta-item"><strong>Presenters:</strong> Bhora Dheekshit Kumar (2023000638) | P. Venkata Surya Karthik (2023000532) | Rajana Gowtham (2023000851) | Pethakamsetti Samba Srinivasu (2023001803)</div>
        <div class="meta-item"><strong>Project Guide:</strong> Dr. P. Chandra Sekhar, Associate Professor &nbsp;|&nbsp; <strong>Department:</strong> Computer Science and Systems Engineering, GITAM School of CSE</div>
      </div>
    </div>
    <div class="header-logo">
      <img src="data:image/png;base64,{logo_b64}" alt="GITAM Emblem" />
    </div>
  </div>

  <!-- MAIN POSTER CONTENT -->
  <div class="poster-grid">

    <!-- LEFT COLUMN -->
    <div class="column">

      <!-- INTRODUCTION -->
      <div class="section-card">
        <div class="section-header">Introduction & Problem Statement</div>
        <div class="section-content">
          <p><strong>Operational Challenges in Higher Education:</strong> University examination divisions process tens of thousands of physical answer booklets per semester. Traditional manual grading suffers from transit losses, chain-of-custody tracking gaps, high vulnerability to physical damage, and significant administrative overhead.</p>
          <p><strong>Cognitive Bias & Anonymity Gaps:</strong> Exposure of student roll numbers, college codes, and candidate identities introduces unconscious halo and regional grading bias, threatening academic fairness.</p>
          <p><strong>Tabulation & Calculation Errors:</strong> Manual marks entry on physical booklet covers leads to recurring arithmetic errors during totaling, delaying university result declarations and causing extensive student re-evaluation grievances.</p>
          <p><strong>The Anseris Innovation:</strong> A centralized digital platform providing automated multi-page script scanning, AES-256-GCM barcode anonymity, 3-zone ergonomic evaluation, real-time rubric guardrails, and cryptographic auditability.</p>
        </div>
      </div>

      <!-- LITERATURE REVIEW -->
      <div class="section-card">
        <div class="section-header">Literature Review (Key Publications 2021–2024)</div>
        <div class="section-content">
          <ul class="clean-list">
            <li><strong>S. Patil & R. Kulkarni (IEEE Access 2023):</strong> Secure on-screen marking with RSA watermarking. <em>Strength:</em> Basic booklet splitting. <em>Limitation:</em> High decryption latency; lacked vector annotation canvas.</li>
            <li><strong>L. Chen, Y. Wang, & T. Zhang (Computers & Education 2022):</strong> Heuristic and genetic algorithm script distribution. <em>Limitation:</em> Static quotas ignore live examiner velocity and turnaround urgency.</li>
            <li><strong>A. Kulkarni & R. Balasubramanian (IEEE TLT 2024):</strong> Multi-layer HTML5 Canvas annotation tools. <em>Limitation:</em> Lacked cryptographic hash seals on finalized score commits.</li>
            <li><strong>P. Ramakrishnan et al. (ACM TOCS 2023):</strong> Merkle audit ledgers for high-stakes certification. <em>Limitation:</em> Enterprise blockchain overhead; lacked integrated evaluation UX.</li>
            <li><strong>H. Al-Mansoor & E. Becker (Springer JEDM 2021):</strong> Statistical ANOVA delta bounds (|E1-E2| > 15%). <em>Limitation:</em> Manual offline moderation and reconciliation workflows.</li>
            <li><strong>V. Nair, S. Raman, & D. Chatterjee (IEEE TDSC 2024):</strong> Zero-knowledge identity vaults with dual-controller unmasking. <em>Limitation:</em> Evaluated strictly in simulation without full-stack integration.</li>
          </ul>
        </div>
      </div>

      <!-- RESEARCH GAPS -->
      <div class="section-card">
        <div class="section-header">Research Gaps Identified</div>
        <div class="section-content">
          <ul class="clean-list">
            <li><strong>Plaintext Candidate Identity Exposure:</strong> Student roll numbers exposed to evaluators, inducing unconscious bias and unilateral administrator compromise risks.</li>
            <li><strong>Rigid & Static Workload Allocation:</strong> Static script splitting ignores varying evaluator velocities, causing grading bottlenecks and deadline overruns.</li>
            <li><strong>Human Tabulation & Totaling Errors:</strong> Absence of automated sub-part validation causes recurring arithmetic discrepancies during manual score summation.</li>
            <li><strong>Suboptimal Evaluator Ergonomics:</strong> Generic PDF viewers lack sub-pixel pressure pen tools, rubric ceilings, standard comment chips, and live state autosave.</li>
          </ul>
        </div>
      </div>

      <!-- PROJECT OBJECTIVES -->
      <div class="section-card">
        <div class="section-header">Project Objectives</div>
        <div class="section-content">
          <ul class="clean-list">
            <li><strong>Objective 1 (Barcode Ingestion & Cryptographic Vault):</strong> Automated batch PDF ingestion, barcode parsing, identity page suppression, and AES-256-GCM cipher vault decoupling for 100% blind evaluation.</li>
            <li><strong>Objective 2 (3-Zone Vector Evaluation Workspace):</strong> High-performance browser canvas with pressure pen, highlighter, tick/cross stamps, 0.5-step rubrics, and automated score totaling.</li>
            <li><strong>Objective 3 (Dynamic Workload Allocation & Moderation):</strong> Implement a 5-heuristic velocity-adaptive script allocator and automated moderation alert queue for variance |E1 - E2| > 15%.</li>
            <li><strong>Objective 4 (Cryptographic Audit Ledger & Ceremony):</strong> Sequential SHA-256 hash chaining of all grading events and dual-controller TOTP quorum ceremony for grade unmasking.</li>
          </ul>
        </div>
      </div>

    </div>

    <!-- RIGHT COLUMN -->
    <div class="column">

      <!-- PROPOSED METHODOLOGY -->
      <div class="section-card">
        <div class="section-header">Proposed Methodology & Framework</div>
        <div class="section-content">
          <p><strong>End-to-End Transformation Pipeline:</strong> The system enforces a rigorous multi-stage pipeline guaranteeing absolute anonymity and arithmetic integrity:</p>
          <ul class="clean-list" style="margin-bottom: 2mm;">
            <li><strong>Stage 1 (Batch Ingestion):</strong> Multi-page physical answer booklets scanned at 300 DPI, automatically split by PyPDF, and identity cover sheets suppressed.</li>
            <li><strong>Stage 2 (Identity Decoupling):</strong> Barcode decoded and roll numbers encrypted using PBKDF2 + AES-256-GCM; opaque tokens (<code>ANON-24OS-XXXX</code>) issued.</li>
            <li><strong>Stage 3 (Adaptive Allocation):</strong> Scripts allocated dynamically using velocity-weighted optimization, matching faculty speed and subject expertise.</li>
            <li><strong>Stage 4 (3-Zone Evaluation):</strong> Evaluators mark blind scripts using multi-layer vector canvas overlays with per-question rubric limits and auto-totaling.</li>
            <li><strong>Stage 5 (Moderation Radar):</strong> Scripts with inter-rater variance >15% routed to 3-pane comparative review with mandatory justification logging.</li>
            <li><strong>Stage 6 (Dual-Controller Ceremony):</strong> Two authorized controllers authenticate via TOTP to de-anonymize final grades, sealed with an immutable SHA-256 ledger.</li>
          </ul>
          <div class="diagram-frame">
            <img src="data:image/png;base64,{diag_b64}" alt="Proposed Methodology Diagram" />
          </div>
        </div>
      </div>

      <!-- TOOLS / TECHNOLOGY / ALGORITHMS -->
      <div class="section-card">
        <div class="section-header">Tools, Technology & Algorithms</div>
        <div class="section-content">
          <p><strong>Production Software Stack:</strong></p>
          <ul class="clean-list" style="margin-bottom: 2mm;">
            <li><strong>Backend:</strong> Python 3.13, FastAPI (Asynchronous ASGI), PyPDF, SQLAlchemy 2.0, SQLite (WAL) / PostgreSQL, PyJWT, Cryptography (pyca/cryptography).</li>
            <li><strong>Frontend:</strong> React 19, TypeScript, Vite, HTML5 Canvas API, SVG Overlay Engine, Tailwind CSS, Lucide SVG Icons, Apache Tomcat 11.</li>
          </ul>
          <p><strong>Core Mathematical & Cryptographic Algorithms:</strong></p>
          <ul class="clean-list">
            <li><strong>Barcode Vault Cipher:</strong> <i>f</i>: RollNo &rarr; AES-256-GCM(PBKDF2(Key, Salt)) &rarr; OpaqueToken. Decryption strictly barred without dual-controller quorum.</li>
            <li><strong>Velocity-Adaptive Allocator:</strong> min &Sigma; ((<i>q<sub>i</sub></i> + &Delta;<i>q<sub>i</sub></i>) / <i>v<sub>i</sub></i> &minus; <i>T</i>)<sup>2</sup> subject to daily capacity limits and SLA turnaround constraints.</li>
            <li><strong>Statistical Moderation Alert:</strong> Flag script if &Delta; = |<i>S</i>(<i>E</i><sub>1</sub>) &minus; <i>S</i>(<i>E</i><sub>2</sub>)| / MaxMarks &times; 100% &gt; 15%.</li>
            <li><strong>Cryptographic Audit Hash Chain:</strong> <i>H<sub>n</sub></i> = SHA-256(<i>H<sub>n-1</sub></i> || Timestamp || ActorID || Payload).</li>
          </ul>
        </div>
      </div>

      <!-- REFERENCES -->
      <div class="section-card">
        <div class="section-header">References (IEEE Format)</div>
        <div class="section-content">
          <p style="font-size: 8.5pt; margin-bottom: 1.2mm;">[1] S. Patil and R. Kulkarni, "Secure on-screen marking system architecture for university examinations using asymmetric encryption," <em>IEEE Access</em>, vol. 11, pp. 48210–48223, May 2023.</p>
          <p style="font-size: 8.5pt; margin-bottom: 1.2mm;">[2] L. Chen, Y. Wang, and T. Zhang, "Automated workload balancing and dynamic script allocation in large-scale educational evaluations," <em>Computers & Education</em>, vol. 182, p. 104471, Jun. 2022.</p>
          <p style="font-size: 8.5pt; margin-bottom: 1.2mm;">[3] A. Kulkarni and R. Balasubramanian, "Vector-based digital annotation and ergonomic marking workspaces in academic assessments," <em>IEEE TLT</em>, vol. 17, pp. 312–326, Feb. 2024.</p>
          <p style="font-size: 8.5pt; margin-bottom: 1.2mm;">[4] P. Ramakrishnan, A. Nair, and K. Menon, "Immutable audit ledgers and dual-controller governance ceremonies for university certification," <em>ACM TOCS</em>, vol. 41, no. 3, pp. 1–28, Aug. 2023.</p>
          <p style="font-size: 8.5pt; margin-bottom: 1.2mm;">[5] H. Al-Mansoor and E. Becker, "Statistical moderation protocols and inter-evaluator variance bounds," <em>Springer JEDM</em>, vol. 13, pp. 78–94, Nov. 2021.</p>
          <p style="font-size: 8.5pt; margin-bottom: 0;">[6] V. Nair, S. Raman, and D. Chatterjee, "Zero-knowledge academic identity vaults with multi-party unsealing ceremonies," <em>IEEE TDSC</em>, vol. 21, pp. 102–117, Jan. 2024.</p>
        </div>
      </div>

    </div>

  </div>

  <!-- FOOTER -->
  <div class="poster-footer">
    <div>GITAM Deemed to be University — Department of Computer Science & Systems Engineering | Capstone Project Introduction</div>
    <div>Anseris: Secure Digital Examination Evaluation Platform | Academic Exhibition Poster (A3 Portrait)</div>
  </div>

</body>
</html>
"""

    html_file = ROOT_DIR / "poster_render.html"
    with open(html_file, "w", encoding="utf-8") as f:
        f.write(html_content)
    print(f"Generated Poster HTML: {html_file}")

    browser = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    if not os.path.exists(browser):
        browser = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

    cmd = [
        browser,
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={PDF_OUT_PROJECT}",
        str(html_file)
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if PDF_OUT_PROJECT.exists() and PDF_OUT_PROJECT.stat().st_size > 1000:
        print(f"SUCCESS: Created Poster PDF at {PDF_OUT_PROJECT} ({PDF_OUT_PROJECT.stat().st_size} bytes)")
        import shutil
        shutil.copy(PDF_OUT_PROJECT, PDF_OUT_DOWNLOADS)
        print(f"SUCCESS: Copied to {PDF_OUT_DOWNLOADS}")
    else:
        print(f"PDF generation failed: {res.stderr}")

if __name__ == "__main__":
    main()
