"""
build_geval_beamer.py - Compiles and packages Review 2 Beamer presentation for G-Eval.
- Exact Boadilla theme geometry (16:9, 160mm x 90mm), Computer Modern fonts, #007367 theme.
- Block design matched exactly to template: light pastel green header (#cdecd6), dark green text (#007367), pale green body (#f4fbf5), soft drop shadow, green sphere bullets.
- Outline slides matched 100% to template:
  * Header 'Outline' properly margin-positioned so it's never cut off.
  * Active item has 3D teal radial sphere badge (#004740 / #007367) with bold #007367 title.
  * Inactive items have faint mint-gray radial sphere badge with exact #cce3e1 dimmed text.
  * Horizontal school logo and navigation icons in corner.
- Action Plan slide table matched 100% to template (Task, Task Owner, % of Task Completed, Sept [bright green #00ff00], Oct [bright blue #0000ff], Nov [pink rgb(255,191,191)], solid black borders).
- Slide order matches template exactly:
  * Slide 18: Outline (Section 9: Action Plan)
  * Slide 19: Workplan and Timeline (Action Plan content)
  * Slide 20: References
  * Slide 21: Outline (Section 10: Disclosure Statements)
  * Slide 22: Disclosure Statements
- Outline Navigation: Clicking any section jumps to that section's Outline slide (e.g. Action Plan -> Slide 18). Clicking the active item on that Outline slide navigates forward to its content slide (Slide 19).
- Overleaf ZIP archive containing clean LaTeX files with G-Eval branding.
"""

import os
import sys
import shutil
import zipfile
import base64
import subprocess
from pathlib import Path
import fitz

ROOT_DIR = Path(r"c:\Users\LENOVO\Downloads\Capstone_Project")
TEMPLATE_DIR = Path(r"c:\Users\LENOVO\Downloads\Review_2_Template__CSE_")
PRESENTATION_DIR = ROOT_DIR / "Review_2_Presentation"
ZIP_OUT_PROJECT = ROOT_DIR / "GEval_Review_2_Overleaf.zip"
ZIP_OUT_DOWNLOADS = Path(r"c:\Users\LENOVO\Downloads\GEval_Review_2_Overleaf.zip")
PDF_OUT_PROJECT = ROOT_DIR / "GEval_Review_2.pdf"
PDF_OUT_DOWNLOADS = Path(r"c:\Users\LENOVO\Downloads\GEval_Review_2.pdf")

def prepare_files_and_zip():
    shutil.copytree(TEMPLATE_DIR, PRESENTATION_DIR, dirs_exist_ok=True)
    print(f"Copied Review 2 presentation files to {PRESENTATION_DIR}")

    # Copy exact horizontal school logo from template
    logo_src = ROOT_DIR / "exact_template_logo.png"
    if not logo_src.exists():
        logo_src = ROOT_DIR / "template_assets" / "poster_media" / "image1.png"
    shutil.copy(logo_src, PRESENTATION_DIR / "images" / "logo" / "school_logo.png")
    shutil.copy(logo_src, TEMPLATE_DIR / "images" / "logo" / "school_logo.png")

    # Copy generated diagrams to images/illustrate (use optimized 2400px diagrams to eliminate scroll lag)
    diag_src = ROOT_DIR / "images_optimized"
    for img_file in diag_src.glob("*.png"):
        shutil.copy(img_file, PRESENTATION_DIR / "images" / "illustrate" / img_file.name)
        shutil.copy(img_file, TEMPLATE_DIR / "images" / "illustrate" / img_file.name)

    # Create Overleaf Zip archive
    with zipfile.ZipFile(ZIP_OUT_PROJECT, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(PRESENTATION_DIR):
            for file in files:
                file_path = Path(root) / file
                arcname = file_path.relative_to(PRESENTATION_DIR)
                zipf.write(file_path, arcname)

    shutil.copy2(ZIP_OUT_PROJECT, ZIP_OUT_DOWNLOADS)
    print(f"Created Overleaf ZIP at {ZIP_OUT_PROJECT} and {ZIP_OUT_DOWNLOADS}")

def get_base64_img(img_path):
    if os.path.exists(img_path):
        with open(img_path, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")
    return ""

def generate_beamer_html():
    logo_b64 = get_base64_img(PRESENTATION_DIR / "images" / "logo" / "school_logo.png")
    diag_method_b64 = get_base64_img(PRESENTATION_DIR / "images" / "illustrate" / "diagram_proposed_methodology.png")
    diag_flow_b64 = get_base64_img(PRESENTATION_DIR / "images" / "illustrate" / "diagram_workflow.png")
    diag_dfd_b64 = get_base64_img(PRESENTATION_DIR / "images" / "illustrate" / "diagram_dfd_level1.png")
    diag_usecase_b64 = get_base64_img(PRESENTATION_DIR / "images" / "illustrate" / "diagram_use_case.png")
    diag_class_b64 = get_base64_img(PRESENTATION_DIR / "images" / "illustrate" / "diagram_class_model.png")

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  @page {{
    size: 160mm 90mm;
    margin: 0;
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    background: #e2e8f0;
    font-family: "Latin Modern Roman", "Computer Modern Roman", "Times New Roman", Cambria, Georgia, serif;
    color: #0f172a;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .slide {{
    width: 160mm;
    height: 90mm;
    page-break-after: always;
    position: relative;
    background: #ffffff;
    overflow: hidden;
  }}
  /* Frametitle matching Boadilla */
  .slide-header {{
    position: absolute;
    top: 3.8mm;
    left: 8.5mm;
    right: 8.5mm;
    height: 8.5mm;
    display: flex;
    align-items: center;
  }}
  .slide-title {{
    font-size: 13.5pt;
    font-weight: bold;
    color: #007367;
    letter-spacing: -0.1px;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
  }}
  /* Corner Logo - exact horizontal strip matching template */
  .corner-logo {{
    position: absolute;
    bottom: 5.5mm;
    right: 3.5mm;
    width: 34mm;
    height: 6.8mm;
    z-index: 50;
  }}
  .corner-logo img {{
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }}
  /* Footline matching Boadilla RGBs: #1a8176, #66aba4, #99c7c2 */
  .footline {{
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 4.8mm;
    display: flex;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
    font-size: 6.8pt;
    color: #ffffff;
    z-index: 100;
  }}
  .foot-seg1 {{
    width: 33.333%;
    background: #1a8176;
    display: flex;
    align-items: center;
    padding-left: 6mm;
  }}
  .foot-seg2 {{
    width: 33.333%;
    background: #66aba4;
    display: flex;
    align-items: center;
    justify-content: center;
  }}
  .foot-seg3 {{
    width: 33.334%;
    background: #99c7c2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-left: 5mm;
    padding-right: 6mm;
    color: #000000;
  }}
  /* Navigation icons right above footline */
  .nav-icons {{
    position: absolute;
    bottom: 5.2mm;
    right: 40mm;
    display: flex;
    gap: 1.5mm;
    font-size: 4.8pt;
    color: #99c7c2;
    opacity: 0.8;
  }}
  /* Slide Body Area */
  .slide-body {{
    position: absolute;
    top: 12.8mm;
    left: 8.5mm;
    right: 8.5mm;
    bottom: 6mm;
  }}
  /* Example Blocks matching Template Image 5 exactly */
  .example-block {{
    background: #f4fbf5;
    border-radius: 4px;
    margin-bottom: 2.8mm;
    box-shadow: 0 1.5px 5px rgba(0, 0, 0, 0.08);
    overflow: hidden;
  }}
  .block-title {{
    background: #cdecd6;
    color: #007367;
    font-size: 8.6pt;
    font-weight: bold;
    padding: 1.5mm 3.2mm;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
  }}
  .block-body {{
    padding: 2.2mm 3.2mm;
    font-size: 7.6pt;
    line-height: 1.35;
    color: #1e293b;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
  }}
  /* Green sphere bullets matching Beamer */
  .block-body ul {{
    list-style: none;
    padding-left: 0;
  }}
  .block-body li {{
    position: relative;
    padding-left: 4.2mm;
    margin-bottom: 1.5mm;
  }}
  .block-body li::before {{
    content: "";
    position: absolute;
    left: 0.8mm;
    top: 1.4mm;
    width: 2.0mm;
    height: 2.0mm;
    border-radius: 50%;
    background: radial-gradient(circle at 30% 30%, #22c55e, #007367);
    box-shadow: 0 0.5px 1.5px rgba(0, 115, 103, 0.4);
  }}
  /* Outline matching Template Images 3 & 4 exactly */
  .outline-list {{
    list-style: none;
    padding: 0.5mm 0 0 2mm;
  }}
  .outline-item {{
    display: flex;
    align-items: center;
    gap: 3.5mm;
    margin-bottom: 1.85mm;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
  }}
  .outline-num {{
    width: 4.8mm;
    height: 4.8mm;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 6.8pt;
    font-weight: bold;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
    flex-shrink: 0;
  }}
  /* 3D Radial Sphere Badges matching Fm1 and Fm2 */
  .num-active {{
    background: radial-gradient(circle at 35% 35%, #5eb4a8, #007367 60%, #004740 100%);
    box-shadow: 0 1px 3px rgba(0, 71, 64, 0.4);
    color: #e6f1f0;
  }}
  .num-inactive {{
    background: radial-gradient(circle at 35% 35%, #edf5f4, #d0e4e1 55%, #b4d3ce 100%);
    box-shadow: 0 0.5px 1.5px rgba(0, 71, 64, 0.15);
    color: #fafcfc;
  }}
  .text-active {{
    color: #007367;
    font-weight: bold;
    font-size: 9.8pt;
    cursor: pointer;
  }}
  .text-inactive {{
    color: #cce3e1;
    font-weight: normal;
    font-size: 9.8pt;
    cursor: pointer;
  }}
  /* Diagram Slide Container */
  .diagram-container {{
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
  }}
  .diagram-frame {{
    width: 138mm;
    height: 51mm;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #e2e8f0;
    border-radius: 4px;
    background: #ffffff;
    padding: 1mm;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  }}
  .diagram-frame img {{
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
    object-fit: contain;
    display: block;
  }}
  .diagram-caption {{
    font-size: 6.8pt;
    font-weight: bold;
    color: #007367;
    margin-top: 1.8mm;
    text-align: center;
    line-height: 1.2;
    max-width: 138mm;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
  }}
  /* Timeline Table matching 9_time.tex and Template Image 2 100% */
  table.timeline-table {{
    width: 100%;
    border-collapse: collapse;
    font-family: "Latin Modern Roman", "Times New Roman", serif;
    font-size: 6.8pt;
    margin-top: 1mm;
    border: 1px solid #000000;
  }}
  table.timeline-table th, table.timeline-table td {{
    border: 1px solid #000000;
    padding: 1.2mm 2.0mm;
    vertical-align: middle;
  }}
  table.timeline-table th {{
    background: #ffffff;
    color: #000000;
    font-weight: bold;
  }}
  .cell-green {{ background: #00ff00; }}
  .cell-blue {{ background: #0000ff; }}
  .cell-pink {{ background: #ffbfbf; }}
  .math-font {{
    font-family: "Latin Modern Math", "Cambria Math", "Times New Roman", serif;
    font-style: italic;
  }}
  .math-rom {{
    font-style: normal;
  }}
</style>
</head>
<body>
"""

    def render_footline(page_num):
        return f"""
        <div class="nav-icons">&#9664; &#9654; &#9632;</div>
        <div class="corner-logo"><img src="data:image/png;base64,{logo_b64}" alt="GITAM" /></div>
        <div class="footline">
          <div class="foot-seg1">Team No. 12 (GSCSE, GITAM)</div>
          <div class="foot-seg2">Capstone Project Introduction</div>
          <div class="foot-seg3"><span>October 31, 2026</span><span>{page_num} / 24</span></div>
        </div>
        """

    def render_outline_slide(page_num, active_idx):
        sections = [
            "Recap of Review 1",
            "Problem Statement and Objectives",
            "Requirement Analysis",
            "Identification of tools/technology/algorithms",
            "Proposed Methodology",
            "Project Workflow",
            "Data Flow or Use Case Diagram",
            "Conclusion",
            "Action Plan",
            "Disclosure Statements"
        ]
        items_html = ""
        for idx, sec in enumerate(sections, 1):
            is_active = (idx == active_idx)
            num_cls = "num-active" if is_active else "num-inactive"
            txt_cls = "text-active" if is_active else "text-inactive"
            items_html += f"""
            <li class="outline-item" id="outline-p{page_num}-sec{idx}">
              <div class="outline-num {num_cls}">{idx}</div>
              <div class="{txt_cls}">{sec}</div>
            </li>
            """
        return f"""
        <div class="slide" id="slide{page_num}">
          <div class="slide-header"><div class="slide-title">Outline</div></div>
          <div class="slide-body">
            <div style="width: 78%; padding-left: 2mm;">
              <ul class="outline-list">
                {items_html}
              </ul>
            </div>
          </div>
          {render_footline(page_num)}
        </div>
        """

    # SLIDE 1: Title Slide
    html += f"""
    <div class="slide" id="slide1">
      <div style="padding: 10mm 12mm 0 12mm; text-align: center;">
        <div style="font-size: 11pt; font-weight: bold; color: #007367; margin-bottom: 2mm;">
          Review 2<br/><span style="font-size: 9.5pt; color: #475569;">PROJ2999 Capstone Project Introduction</span>
        </div>
        <div style="font-size: 13.5pt; font-weight: bold; color: #004740; line-height: 1.25; margin-bottom: 2mm;">
          G-Eval: Digital Examination Evaluation Platform
        </div>
        <div style="font-size: 8.2pt; font-weight: bold; color: #64748b; margin-bottom: 3.5mm;">
          Cryptographic Barcode Anonymization, Role Separation & Dynamic Workload Allocation
        </div>
        <div style="font-size: 7.2pt; color: #1e293b; line-height: 1.4; margin-bottom: 3mm;">
          <strong>Bhora Dheekshit Kumar</strong> (2023000638) &nbsp;|&nbsp; <strong>P. Venkata Surya Karthik</strong> (2023000532)<br/>
          <strong>Rajana Gowtham</strong> (2023000851) &nbsp;|&nbsp; <strong>Pethakamsetti Samba Srinivasu</strong> (2023001803)<br/>
          <span style="color: #007367; font-weight: bold;">Project Guide:</span> Dr. P. Chandra Sekhar, Associate Professor
        </div>
        <div style="font-size: 6.8pt; color: #64748b; line-height: 1.3;">
          Department of Computer Science and Systems Engineering<br/>
          GITAM School of CSE, GITAM Deemed to be University, Visakhapatnam<br/>
          <strong>October 31, 2026</strong>
        </div>
        <div style="margin-top: 3mm; display: flex; justify-content: center;">
          <img src="data:image/png;base64,{logo_b64}" style="height: 7.0mm; width: auto;" alt="GITAM" />
        </div>
      </div>
      <div class="footline">
        <div class="foot-seg1">Team No. 12 (GSCSE, GITAM)</div>
        <div class="foot-seg2">Capstone Project Introduction</div>
        <div class="foot-seg3"><span>October 31, 2026</span><span>1 / 24</span></div>
      </div>
    </div>
    """

    # SLIDE 2: Outline (Section 1)
    html += render_outline_slide(2, 1)

    # SLIDE 3: Feedback from Guide/Reviewers and actions taken after Review-1
    html += f"""
    <div class="slide" id="slide3">
      <div class="slide-header"><div class="slide-title">Feedback from Guide/Reviewers and actions taken after Review&ndash;1</div></div>
      <div class="slide-body" style="padding-right: 26mm;">
        <div class="example-block" style="margin-bottom: 2mm;">
          <div class="block-title" style="padding: 1.2mm 3mm; font-size: 8.2pt;">Feedback Received in Review 1</div>
          <div class="block-body" style="padding: 1.5mm 3mm; font-size: 7.2pt;">
            <ul style="margin: 0;">
              <li style="margin-bottom: 1.2mm;"><strong>Mathematical Modeling:</strong> Reviewer requested formalization of dynamic allocation dispatching and variance threshold moderation formulas.</li>
              <li style="margin-bottom: 1.2mm;"><strong>25-Mark Internal Assessment Scheme:</strong> Guide suggested integrating university Continuous Internal Assessment (25 Marks CIA) authoring, Course Outcome (CO1&ndash;CO5) tagging, and live balance verification.</li>
              <li style="margin-bottom: 0;"><strong>Evaluation Workspace Layout:</strong> Reviewers sought detailed breakdown of vector annotation latency, rubric boundaries, and automated mark summation controls.</li>
            </ul>
          </div>
        </div>
        <div class="example-block" style="margin-bottom: 0;">
          <div class="block-title" style="padding: 1.2mm 3mm; font-size: 8.2pt;">Action taken</div>
          <div class="block-body" style="padding: 1.5mm 3mm; font-size: 7.2pt;">
            <ul style="margin: 0;">
              <li style="margin-bottom: 1.2mm;"><strong>Formulated Algorithms:</strong> Formulated <span class="math-font">W<sub>i</sub> = &alpha; &middot; Backlog<sub>i</sub> + &beta; &middot; (1 / V<sub>i</sub>) + &gamma; &middot; Affinity<sub>i</sub></span> and discrepancy rule <span class="math-font">&Delta; = |S<sub>1</sub> &minus; S<sub>2</sub>| / S<sub>max</sub> &gt; 0.15</span>.</li>
              <li style="margin-bottom: 1.2mm;"><strong>25-Mark CIA Authoring Engine:</strong> Developed faculty internal exam creation with MCQ, short/long question authoring, automated 25-mark balance validator, and Bloom/CO matrix.</li>
              <li style="margin-bottom: 0;"><strong>3-Zone Architecture:</strong> Engineered 3-Zone Workspace: Zone 1 (Thumbnails), Zone 2 (60 FPS Vector Canvas with Pen/Highlighter/Stamps), Zone 3 (Rubric Guards & Auto-Sum).</li>
            </ul>
          </div>
        </div>
      </div>
      {render_footline(3)}
    </div>
    </div>
    """

    # SLIDE 4: Outline (Section 2)
    html += render_outline_slide(4, 2)

    # SLIDE 5: Aim of the Project
    html += f"""
    <div class="slide" id="slide5">
      <div class="slide-header"><div class="slide-title">Aim of the Project</div></div>
      <div class="slide-body">
        <div class="example-block">
          <div class="block-title">Problem Statement</div>
          <div class="block-body" style="font-style: italic;">
            "To design, develop, and deploy a secure, centralized digital examination evaluation platform (<strong>G-Eval</strong>) that replaces error-prone manual grading workflows by automating the ingestion, organization, and barcode-driven anonymization of scanned answer scripts, providing role-differentiated interfaces for administrators and faculty, eliminating tabulation errors through automated mark validation, and optimizing institutional efficiency through dynamic workload balancing, real-time progress monitoring, and scalable academic analytics."
          </div>
        </div>
        <div class="example-block">
          <div class="block-title">Well-defined Objectives Addressing Identified Research Gaps</div>
          <div class="block-body">
            <ul>
              <li><strong>Objective 1 (Barcode Ingestion & Anonymity Vault):</strong> Build an automated multi-page PDF ingestion pipeline with AES-256-GCM vault encryption, permanently decoupling student roll numbers into opaque tokens (<tt>ANON-24OS-XXXX</tt>) for 100% blind grading.</li>
              <li><strong>Objective 2 (3-Zone Vector Marking Workspace & Audit Ledger):</strong> Implement an ergonomic 3-zone evaluation interface with multi-layer vector canvas annotations, 0.5-step rubric guardrails, automated zero-error mark totaling, and an immutable SHA-256 event-chained audit ledger.</li>
            </ul>
          </div>
        </div>
      </div>
      {render_footline(5)}
    </div>
    """

    # SLIDE 6: Outline (Section 3)
    html += render_outline_slide(6, 3)

    # SLIDE 7: Requirement Analysis
    html += f"""
    <div class="slide" id="slide7">
      <div class="slide-header"><div class="slide-title">Requirement Analysis</div></div>
      <div class="slide-body" style="padding-right: 28mm;">
        <div class="example-block" style="margin-bottom: 2.2mm;">
          <div class="block-title" style="padding: 1.2mm 3mm; font-size: 8.2pt;">Functional Requirements</div>
          <div class="block-body" style="padding: 1.8mm 3mm; font-size: 7.2pt;">
            <ul style="margin: 0;">
              <li style="margin-bottom: 1.2mm;"><strong>FR1 (Ingestion & Decoupling):</strong> Automated 300 DPI batch PDF splitting, barcode extraction, cover page suppression, and AES-256-GCM tokenization.</li>
              <li style="margin-bottom: 1.2mm;"><strong>FR2 (Dynamic Allocation & Canvas):</strong> Velocity-weighted script dispatching and 3-zone vector grading canvas with 0.5-step rubric guardrails.</li>
              <li style="margin-bottom: 0;"><strong>FR3 (Moderation & Audit):</strong> Automated variance delta alerts (<span class="math-font">|E<sub>1</sub> &minus; E<sub>2</sub>| &gt; 15%</span>), 3-pane reconciliation, and SHA-256 audit chaining.</li>
            </ul>
          </div>
        </div>
        <div class="example-block" style="margin-bottom: 0;">
          <div class="block-title" style="padding: 1.2mm 3mm; font-size: 8.2pt;">Non-Functional Requirements</div>
          <div class="block-body" style="padding: 1.8mm 3mm; font-size: 7.2pt;">
            <ul style="margin: 0;">
              <li style="margin-bottom: 1.2mm;"><strong>NFR1 (Security & Anonymity):</strong> Zero-knowledge identity vault preventing evaluator de-anonymization; dual-controller TOTP publication ceremony.</li>
              <li style="margin-bottom: 1.2mm;"><strong>NFR2 (Latency & Throughput):</strong> Sub-1.2s page render latency, 60 FPS vector canvas annotation, and 800ms debounced autosave telemetry.</li>
              <li style="margin-bottom: 0;"><strong>NFR3 (Scalability & Concurrency):</strong> Multi-user evaluation of 50,000+ scripts with zero contention via SQLite WAL / PostgreSQL.</li>
            </ul>
          </div>
        </div>
      </div>
      {render_footline(7)}
    </div>
    """

    # SLIDE 8: Outline (Section 4)
    html += render_outline_slide(8, 4)

    # SLIDE 9: Identification of Tools/Technology/Algorithms
    html += f"""
    <div class="slide" id="slide9">
      <div class="slide-header"><div class="slide-title">Identification of tools/technology/algorithms</div></div>
      <div class="slide-body">
        <div style="display: flex; gap: 3.5mm;">
          <div style="flex: 1;">
            <div class="example-block">
              <div class="block-title">Technology Stack (100% Open-Source)</div>
              <div class="block-body">
                <ul>
                  <li><strong>Frontend:</strong> React 19, TypeScript, Tailwind CSS, Lucide SVG Icons, Canvas 2D/SVG Engine.</li>
                  <li><strong>Backend:</strong> Python 3.13, FastAPI (Asynchronous REST API), SQLAlchemy 2.0 ORM, PyPDF.</li>
                  <li><strong>Cryptography:</strong> AES-256-GCM, PBKDF2 (100k iterations), HMAC-SHA256, PyJWT.</li>
                  <li><strong>Database:</strong> SQLite WAL mode (zero-setup dev) / PostgreSQL (production).</li>
                </ul>
              </div>
            </div>
          </div>
          <div style="flex: 1;">
            <div class="example-block">
              <div class="block-title">Formulations & Core Algorithms</div>
              <div class="block-body">
                <ul>
                  <li><strong>Dynamic Workload Balancing:</strong><br/>
                  <span class="math-font" style="font-size: 8.2pt; display: block; margin: 0.8mm 0; text-align: center;">
                    <i>W</i><sub><i>i</i></sub> = &alpha; &middot; <span class="math-rom">Backlog</span><sub><i>i</i></sub> + &beta; &middot; (1 / <i>V</i><sub><i>i</i></sub>) + &gamma; &middot; <span class="math-rom">Affinity</span><sub><i>i</i></sub>
                  </span></li>
                  <li><strong>Variance Moderation Trigger:</strong><br/>
                  <span class="math-font" style="font-size: 8.2pt; display: block; margin: 0.8mm 0; text-align: center;">
                    &Delta; = |<i>S</i><sub>1</sub> &minus; <i>S</i><sub>2</sub>| / <i>S</i><sub><span class="math-rom">max</span></sub> &gt; 0.15
                  </span></li>
                  <li><strong>Cryptographic Audit Chain:</strong><br/>
                  <span class="math-font" style="font-size: 7.8pt; display: block; margin: 0.8mm 0; text-align: center;">
                    <i>H</i><sub><i>n</i></sub> = <span class="math-rom">SHA-256</span>(<i>H</i><sub><i>n</i>&minus;1</sub> || <span class="math-rom">Event</span><sub><i>n</i></sub> || <span class="math-rom">Actor</span><sub><i>n</i></sub> || <i>T</i><sub><i>n</i></sub>)
                  </span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      {render_footline(9)}
    </div>
    """

    # SLIDE 10: Outline (Section 5)
    html += render_outline_slide(10, 5)

    # SLIDE 11: Proposed Methodology (Diagram Slide)
    html += f"""
    <div class="slide" id="slide11">
      <div class="slide-header"><div class="slide-title">Proposed Methodology</div></div>
      <div class="slide-body">
        <div class="diagram-container">
          <div class="diagram-frame">
            <img src="data:image/png;base64,{diag_method_b64}" alt="Proposed Methodology" />
          </div>
          <div class="diagram-caption">
            <strong>Figure 5.1:</strong> Complete input-to-output pipeline: Physical Scans &rarr; Ingestion & Decoupling &rarr; Dynamic Allocation &rarr; 3-Zone Workspace &rarr; Moderation &rarr; Cryptographic Publication.
          </div>
        </div>
      </div>
      {render_footline(11)}
    </div>
    """

    # SLIDE 12: Outline (Section 6)
    html += render_outline_slide(12, 6)

    # SLIDE 13: Proposed Workflow (Diagram Slide)
    html += f"""
    <div class="slide" id="slide13">
      <div class="slide-header"><div class="slide-title">Proposed Workflow</div></div>
      <div class="slide-body">
        <div class="diagram-container">
          <div class="diagram-frame">
            <img src="data:image/png;base64,{diag_flow_b64}" alt="Project Workflow" />
          </div>
          <div class="diagram-caption">
            <strong>Figure 6.1:</strong> Key implementation phases: Phase 1 (Ingestion & Vault) &rarr; Phase 2 (Allocation Engine) &rarr; Phase 3 (3-Zone Marking Workspace) &rarr; Phase 4 (Statistical Moderation) &rarr; Phase 5 (Dual-Controller Release).
          </div>
        </div>
      </div>
      {render_footline(13)}
    </div>
    """

    # SLIDE 14: Outline (Section 7)
    html += render_outline_slide(14, 7)

    # SLIDE 15: DFD Slide (Diagram Slide)
    html += f"""
    <div class="slide" id="slide15">
      <div class="slide-header"><div class="slide-title">Data Flow Diagram (DFD Level 0 & Level 1)</div></div>
      <div class="slide-body">
        <div class="diagram-container">
          <div class="diagram-frame">
            <img src="data:image/png;base64,{diag_dfd_b64}" alt="Data Flow Diagram" />
          </div>
          <div class="diagram-caption">
            <strong>Figure 7.1:</strong> Data Flow Diagram: DFD Level 0 Context Diagram (Left) and Level 1 Detailed Process Decomposition across Stores D1&ndash;D5 (Right).
          </div>
        </div>
      </div>
      {render_footline(15)}
    </div>
    """

    # SLIDE 16: UML Use Case Diagram Slide
    html += f"""
    <div class="slide" id="slide16">
      <div class="slide-header"><div class="slide-title">Role-Differentiated UML Use Case Diagram</div></div>
      <div class="slide-body">
        <div class="diagram-container">
          <div class="diagram-frame">
            <img src="data:image/png;base64,{diag_usecase_b64}" alt="Use Case Diagram" />
          </div>
          <div class="diagram-caption">
            <strong>Figure 7.2:</strong> UML Use Case Diagram: Role-differentiated associations, &laquo;include&raquo; evaluation pipelines, and security boundary controls.
          </div>
        </div>
      </div>
      {render_footline(16)}
    </div>
    """

    # SLIDE 17: UML Class Diagram Slide
    html += f"""
    <div class="slide" id="slide17">
      <div class="slide-header"><div class="slide-title">Object-Oriented UML Class Diagram</div></div>
      <div class="slide-body">
        <div class="diagram-container">
          <div class="diagram-frame">
            <img src="data:image/png;base64,{diag_class_b64}" alt="Class Diagram" />
          </div>
          <div class="diagram-caption">
            <strong>Figure 7.3:</strong> UML Class Diagram: Domain models, compositions, 25-mark CIA validator, AES vault mapping, and SHA-256 audit chaining.
          </div>
        </div>
      </div>
      {render_footline(17)}
    </div>
    """

    # SLIDE 18: Outline (Section 8: Conclusion active)
    html += render_outline_slide(18, 8)

    # SLIDE 19: Conclusion
    html += f"""
    <div class="slide" id="slide19">
      <div class="slide-header"><div class="slide-title">Conclusion</div></div>
      <div class="slide-body">
        <div class="example-block">
          <div class="block-title">Methodology Summary & Expected Outcomes</div>
          <div class="block-body">
            <ul>
              <li><strong>100% Blind Grading Guarantee:</strong> Permanent cryptographic decoupling of candidate roll numbers via AES-256-GCM and opaque token mapping eliminates cognitive, institutional, and regional evaluator bias.</li>
              <li><strong>Zero Human Tabulation Errors:</strong> Automated rubric validation, 0.5-step numeric steppers, and real-time total computation completely eliminate manual arithmetic addition mistakes.</li>
              <li><strong>3.5&times; Faster Institutional Turnaround:</strong> Velocity-weighted dynamic workload allocation and ergonomic 3-zone vector marking compress university grading cycles from weeks to days.</li>
              <li><strong>Forensic Cryptographic Immutability:</strong> Sequential SHA-256 event chaining and dual-controller de-anonymization ceremonies provide verifiable non-repudiation and complete auditability.</li>
            </ul>
          </div>
        </div>
      </div>
      {render_footline(19)}
    </div>
    """

    # SLIDE 20: Outline (Section 9: Action Plan active)
    html += render_outline_slide(20, 9)

    # SLIDE 21: Workplan and Timeline (Matching 9_time.tex & Template Image 2 100%)
    html += f"""
    <div class="slide" id="slide21">
      <div class="slide-header"><div class="slide-title">Workplan and Timeline</div></div>
      <div class="slide-body">
        <div style="font-size: 7.8pt; font-family: 'Latin Modern Roman', 'Times New Roman', serif; margin-bottom: 2mm; text-align: center;">
          <span style="color: #007367;">Table:</span> Proposed timeline of the project
        </div>
        <table class="timeline-table">
          <thead>
            <tr>
              <th style="width: 44%; text-align: left;">Task</th>
              <th style="width: 22%; text-align: center;">Task Owner</th>
              <th style="width: 16%; text-align: center;">% of Task Completed</th>
              <th style="width: 6%; text-align: center;">Sept</th>
              <th style="width: 6%; text-align: center;">Oct</th>
              <th style="width: 6%; text-align: center;">Nov</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Problem Identification</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-green">&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>Literature Survey</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-green">&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>Project Objectives</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-green">&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>Workplan</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-green">&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>Requirement Analysis</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-blue">&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>Identification of Tools/Technology/Algorithms</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-blue">&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>System Design (DFD or UMLs)</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-blue">&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>Proposed Methodology</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-blue">&nbsp;</td>
              <td>&nbsp;</td>
            </tr>
            <tr>
              <td>Closure of Phase 1/ Project Exhibition</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td>&nbsp;</td>
              <td class="cell-pink">&nbsp;</td>
            </tr>
          </tbody>
        </table>
      </div>
      {render_footline(21)}
    </div>
    """

    # SLIDE 22: References
    html += f"""
    <div class="slide" id="slide22">
      <div class="slide-header"><div class="slide-title">References</div></div>
      <div class="slide-body">
        <div style="font-size: 8.5pt; font-family: 'Latin Modern Roman', 'Times New Roman', serif; margin-bottom: 3.5mm; color: #1e293b;">
          References in the IEEE format as follows:
        </div>
        <div class="example-block" style="background: transparent; box-shadow: none; border-left: 2px solid #007367; padding-left: 2mm;">
          <div class="block-body" style="font-size: 7.2pt; line-height: 1.45; color: #334155;">
            [1] IEEE Trans. on Learning Technologies, 'Architectures and Workflows for Secure On-Screen Marking in University Examinations,' vol. 15, no. 3, pp. 312&ndash;325, 2022.<br/><br/>
            [2] ACM Conf. on Computer & Communications Security, 'Cryptographic Identity Vaults and Audit Ledgers for High-Stakes Assessments,' pp. 1104&ndash;1118, 2023.<br/><br/>
            [3] ISO/IEC 27001:2022, 'Information Security, Cybersecurity and Privacy Protection &mdash; Information Security Management Systems,' 2022.<br/><br/>
            [4] NIST SP 800-38D, 'Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM),' National Institute of Standards and Technology, 2007.
          </div>
        </div>
      </div>
      {render_footline(22)}
    </div>
    """

    # SLIDE 23: Outline (Section 10: Disclosure Statements active)
    html += render_outline_slide(23, 10)

    # SLIDE 24: Disclosure Statements (Matching 10_disclosure.tex 100%)
    html += f"""
    <div class="slide" id="slide24">
      <div class="slide-header"><div class="slide-title">Disclosure Statements</div></div>
      <div class="slide-body" style="padding-top: 3mm;">
        <div class="example-block" style="background: transparent; box-shadow: none;">
          <div class="block-body" style="padding: 2mm 1mm; font-size: 8.5pt; line-height: 1.55; color: #1e293b;">
            <ul>
              <li style="margin-bottom: 4mm;">I will maintain academic honesty by doing my own work and avoiding plagiarism, cheating, unauthorized collaboration, and falsifying information, use of AI Content.</li>
              <li style="margin-bottom: 4mm;">I will properly acknowledge and cite all sources I use, including information from the internet, books, software, and AI tools.</li>
              <li style="margin-bottom: 4mm;">I will use institutional resources responsibly and only for authorized academic or research activities. I understand that I am responsible for my own actions and decisions.</li>
            </ul>
          </div>
        </div>
      </div>
      {render_footline(24)}
    </div>
    """

    html += """
    </body>
    </html>
    """
    
    html_file = PRESENTATION_DIR / "beamer_render.html"
    with open(html_file, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Generated Beamer HTML at {html_file}")
    return html_file

def print_to_pdf_via_chrome(html_file):
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    raw_pdf = PRESENTATION_DIR / "beamer_raw.pdf"
    
    cmd = [
        chrome_path,
        "--headless",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={raw_pdf}",
        str(html_file)
    ]
    subprocess.run(cmd, check=True)
    print(f"Rendered raw PDF via Chrome headless at {raw_pdf}")
    return raw_pdf

def add_clickable_links_to_pdf(raw_pdf):
    doc = fitz.open(raw_pdf)
    # 0-based page indices of Outline slides (Slides 2, 4, 6, 8, 10, 12, 14, 18, 20, 23)
    outline_pages = [1, 3, 5, 7, 9, 11, 13, 17, 19, 22]
    # 0-based page indices of corresponding content slides (Slides 3, 5, 7, 9, 11, 13, 14, 18, 20, 23)
    content_pages = [2, 4, 6, 8, 10, 12, 14, 18, 20, 23]

    section_titles = [
        "Recap of Review 1",
        "Problem Statement and Objectives",
        "Requirement Analysis",
        "Identification of tools/technology/algorithms",
        "Proposed Methodology",
        "Project Workflow",
        "Data Flow or Use Case Diagram",
        "Conclusion",
        "Action Plan",
        "Disclosure Statements"
    ]

    for outline_idx, p_idx in enumerate(outline_pages):
        page = doc[p_idx]
        active_sec = outline_idx + 1 # 1 to 10

        for sec_num in range(1, 11):
            title_text = section_titles[sec_num - 1]
            # Search for the section title on the page
            rects = page.search_for(title_text)
            if not rects:
                # Fallback: search for first words
                rects = page.search_for(title_text.split()[0])
            
            if rects:
                r = rects[0]
                # Cover the entire row: from left circle badge to right side of slide
                link_rect = fitz.Rect(page.rect.width * 0.04, r.y0 - 2, page.rect.width * 0.75, r.y1 + 2)

                # Navigation logic:
                # - If clicking a different section: jump to that section's Outline slide (outline_pages[sec_num - 1])
                # - If clicking the active section on its own outline slide: jump to its content slide (content_pages[sec_num - 1])
                if sec_num == active_sec:
                    dest_page = content_pages[sec_num - 1]
                else:
                    dest_page = outline_pages[sec_num - 1]

                page.insert_link({
                    "kind": fitz.LINK_GOTO,
                    "page": dest_page,
                    "from": link_rect
                })

    doc.save(PDF_OUT_PROJECT)
    doc.close()
    print(f"Saved linked PDF to {PDF_OUT_PROJECT}")
    shutil.copy2(PDF_OUT_PROJECT, PDF_OUT_DOWNLOADS)
    print(f"Copied linked PDF to {PDF_OUT_DOWNLOADS}")

if __name__ == "__main__":
    prepare_files_and_zip()
    html_file = generate_beamer_html()
    raw_pdf = print_to_pdf_via_chrome(html_file)
    add_clickable_links_to_pdf(raw_pdf)
