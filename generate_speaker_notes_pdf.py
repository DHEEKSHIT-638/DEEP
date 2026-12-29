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
<title>ANSERIS - Capstone Review-1 Speaker Notes & Defense Guide (27 Slides)</title>
<style>
  @page {{
    size: A4 portrait;
    margin: 12mm 14mm 14mm 14mm;
    @bottom-right {{
      content: "Page " counter(page) " of " counter(pages);
      font-size: 8pt;
      font-family: 'Segoe UI', system-ui, sans-serif;
      color: #64748b;
    }}
    @bottom-left {{
      content: "ANSERIS — Capstone Project Review-1 (PROJ2999) | GITAM School of CSE";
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
    font-size: 9pt;
    line-height: 1.42;
  }}

  /* Header Section */
  .header-container {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2.5px solid #007367;
    padding-bottom: 10px;
    margin-bottom: 12px;
  }}

  .header-left {{
    flex: 1;
  }}

  .badge-review {{
    background: #007367;
    color: white;
    font-size: 8pt;
    font-weight: 700;
    padding: 2.5px 8px;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    display: inline-block;
    margin-bottom: 4px;
  }}

  .project-title {{
    font-size: 15pt;
    font-weight: 900;
    color: #007367;
    letter-spacing: -0.3px;
    line-height: 1.2;
  }}

  .project-subtitle {{
    font-size: 9.5pt;
    font-weight: 600;
    color: #334155;
    margin-bottom: 4px;
  }}

  .meta-text {{
    font-size: 8pt;
    color: #64748b;
  }}

  .header-right {{
    text-align: right;
    margin-left: 15px;
  }}

  .header-logo {{
    height: 48px;
    object-fit: contain;
  }}

  .section-title {{
    font-size: 11pt;
    font-weight: 800;
    color: #007367;
    border-bottom: 1.5px solid #ccfbf1;
    padding-bottom: 3px;
    margin-top: 14px;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }}

  /* Team Matrix Grid */
  .team-grid {{
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 12px;
  }}

  .speaker-card {{
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 7px 9px;
    background: #f8fafc;
    border-top: 3.5px solid #007367;
  }}

  .speaker-role {{
    font-size: 7.5pt;
    font-weight: 700;
    text-transform: uppercase;
    color: #007367;
    margin-bottom: 2px;
  }}

  .speaker-name {{
    font-weight: 800;
    font-size: 8.5pt;
    color: #0f172a;
    line-height: 1.2;
  }}

  .speaker-reg {{
    font-size: 7.5pt;
    color: #64748b;
    margin-bottom: 3px;
  }}

  .speaker-slides {{
    font-size: 7.5pt;
    font-weight: 700;
    background: #e2e8f0;
    color: #334155;
    padding: 1.5px 5px;
    border-radius: 3px;
    display: inline-block;
  }}

  /* Rubric Table */
  .rubric-table {{
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 14px;
    font-size: 8pt;
  }}

  .rubric-table th, .rubric-table td {{
    border: 1px solid #cbd5e1;
    padding: 5px 8px;
    text-align: left;
  }}

  .rubric-table th {{
    background: #f1f5f9;
    color: #0f172a;
    font-weight: 700;
  }}

  .score-badge {{
    background: #007367;
    color: white;
    font-weight: 800;
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 7.5pt;
    display: inline-block;
  }}

  /* Slide Card */
  .slide-card {{
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    margin-bottom: 10px;
    background: white;
    break-inside: avoid;
    box-shadow: 0 1px 2px rgba(0,0,0,0.03);
  }}

  .slide-header {{
    background: #f1f5f9;
    border-bottom: 1px solid #e2e8f0;
    padding: 6px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top-left-radius: 6px;
    border-top-right-radius: 6px;
  }}

  .slide-num {{
    font-weight: 800;
    color: #007367;
    font-size: 9.5pt;
  }}

  .slide-title {{
    font-weight: 700;
    color: #0f172a;
    font-size: 9.5pt;
    margin-left: 6px;
  }}

  .slide-meta {{
    display: flex;
    gap: 6px;
    align-items: center;
  }}

  .tag-speaker {{
    background: #007367;
    color: white;
    font-size: 7pt;
    font-weight: 600;
    padding: 1.5px 6px;
    border-radius: 4px;
  }}

  .tag-time {{
    background: #f59e0b;
    color: white;
    font-size: 7pt;
    font-weight: 700;
    padding: 1.5px 5px;
    border-radius: 4px;
  }}

  .slide-body {{
    padding: 8px 10px;
  }}

  .speech-box {{
    background: #f8fafc;
    border-left: 3.5px solid #007367;
    padding: 7px 10px;
    border-radius: 0 5px 5px 0;
    font-size: 8.7pt;
    color: #1e293b;
    line-height: 1.45;
  }}

  .speech-box p {{
    margin-bottom: 5px;
  }}

  .speech-box p:last-child {{
    margin-bottom: 0;
  }}

  .speech-highlight {{
    font-weight: 700;
    color: #007367;
  }}

  .tip-box {{
    margin-top: 6px;
    background: #fffbeb;
    border: 1px dashed #f59e0b;
    border-radius: 4px;
    padding: 4px 8px;
    font-size: 7.8pt;
    color: #92400e;
    display: flex;
    align-items: center;
    gap: 6px;
  }}

  .tip-box strong {{
    color: #b45309;
    text-transform: uppercase;
    font-size: 7.2pt;
    letter-spacing: 0.3px;
  }}

  .handoff-box {{
    margin-top: 5px;
    background: #f0fdfa;
    border: 1px solid #99f6e4;
    border-radius: 4px;
    padding: 3.5px 7px;
    font-size: 7.8pt;
    color: #0f766e;
    font-style: italic;
  }}

  /* Q&A Section */
  .qa-card {{
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    margin-bottom: 8px;
    background: white;
    break-inside: avoid;
    padding: 8px 10px;
  }}

  .qa-question {{
    font-weight: 700;
    color: #007367;
    font-size: 9pt;
    margin-bottom: 4px;
  }}

  .qa-answer {{
    font-size: 8.5pt;
    color: #334155;
    line-height: 1.4;
  }}

  .page-break {{
    page-break-before: always;
  }}
</style>
</head>
<body>

  <!-- HEADER -->
  <div class="header-container">
    <div class="header-left">
      <span class="badge-review">Review-1 Presentation Prep Sheet</span>
      <div class="project-title">ANSERIS</div>
      <div class="project-subtitle">Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation</div>
      <div class="meta-text">
        Department of Computer Science and Systems Engineering | GITAM School of CSE<br>
        <strong>Project Guide:</strong> Dr. P. Chandra Sekhar | <strong>Date:</strong> September 25, 2026 | <strong>Aspect Ratio:</strong> 16:9 Beamer (27 Slides)
      </div>
    </div>
    <div class="header-right">
      {'<img class="header-logo" src="data:image/png;base64,' + logo_b64 + '" alt="GITAM Logo">' if logo_b64 else '<strong>GITAM UNIVERSITY</strong>'}
    </div>
  </div>

  <!-- TEAM MATRIX -->
  <div class="section-title">Team Delegation Matrix & Time Allocation (27 Slides Total)</div>
  <div class="team-grid">
    <div class="speaker-card">
      <div class="speaker-role">Speaker 1 (Lead)</div>
      <div class="speaker-name">Bhora Dheekshit Kumar</div>
      <div class="speaker-reg">Reg: 2023000638</div>
      <div class="speaker-slides">Slides 1 – 3 (~2.0 mins)</div>
    </div>
    <div class="speaker-card">
      <div class="speaker-role">Speaker 2</div>
      <div class="speaker-name">P. Venkata Surya Karthik</div>
      <div class="speaker-reg">Reg: 2023000532</div>
      <div class="speaker-slides">Slides 4 – 14 (~4.0 mins)</div>
    </div>
    <div class="speaker-card">
      <div class="speaker-role">Speaker 3</div>
      <div class="speaker-name">Rajana Gowtham</div>
      <div class="speaker-reg">Reg: 2023000851</div>
      <div class="speaker-slides">Slides 15 – 20 (~2.5 mins)</div>
    </div>
    <div class="speaker-card">
      <div class="speaker-role">Speaker 4</div>
      <div class="speaker-name">P. Samba Srinivasu</div>
      <div class="speaker-reg">Reg: 2023001803</div>
      <div class="speaker-slides">Slides 21 – 27 (~2.5 mins)</div>
    </div>
  </div>

  <!-- RUBRIC STRATEGY TABLE -->
  <div class="section-title">Official Evaluation Rubric #R1 (Target: 20 / 20 Marks)</div>
  <table class="rubric-table">
    <thead>
      <tr>
        <th style="width: 25%;">Rubric Dimension</th>
        <th style="width: 10%;">Target</th>
        <th style="width: 20%;">Covered Slides</th>
        <th>Winning Presentation Factor to Impress the Panel</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>a. Identification of Problem</strong></td>
        <td><span class="score-badge">4 / 4 M</span></td>
        <td>Slide 3</td>
        <td>Explains real-world examination vulnerabilities: physical transit loss, halo/regional bias, and manual arithmetic errors.</td>
      </tr>
      <tr>
        <td><strong>b. Literature Survey</strong></td>
        <td><span class="score-badge">4 / 4 M</span></td>
        <td>Slides 5, 7–12, 14</td>
        <td>Exhaustive survey of 6 peer-reviewed papers (IEEE Access, Computers & Educ, IEEE TLT, ACM TOCS, Springer, IEEE TDSC), flowcharts & comparative table.</td>
      </tr>
      <tr>
        <td><strong>c. Project Objectives</strong></td>
        <td><span class="score-badge">4 / 4 M</span></td>
        <td>Slide 20</td>
        <td>Specific, Measurable, Achievable, Relevant, and Time-bound (SMART) objectives directly mapping 1:1 to research gaps.</td>
      </tr>
      <tr>
        <td><strong>d. Work Breakdown & Tasks</strong></td>
        <td><span class="score-badge">4 / 4 M</span></td>
        <td>Slide 22</td>
        <td>Logically sequenced work breakdown structure (WBS) with well-defined individual task ownership across all 4 members.</td>
      </tr>
      <tr>
        <td><strong>e. Timeline & Milestones</strong></td>
        <td><span class="score-badge">4 / 4 M</span></td>
        <td>Slides 22, 24</td>
        <td>Realistic Gantt timeline with month-by-month progress (Sept, Oct, Nov) and a clear 4-phase technical action plan.</td>
      </tr>
    </tbody>
  </table>

  <!-- SLIDES 1 to 27 -->
  <div class="section-title">Slide-by-Slide Speaker Notes & Scripts</div>

  <!-- SLIDE 1 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 1:</span><span class="slide-title">Title Slide</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Bhora Dheekshit Kumar (Lead)</span>
        <span class="tag-time">25s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Respected Project Guide <strong>Dr. P. Chandra Sekhar sir</strong>, and distinguished members of the review panel, a very good morning to all of you.</p>
        <p>I am <strong>Bhora Dheekshit Kumar</strong>, and together with my team members—<strong>P. Venkata Surya Karthik, Rajana Gowtham, and Pethakamsetti Samba Srinivasu</strong>—we are pleased to present our Capstone Project Review-1 titled <span class="speech-highlight">'ANSERIS: Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation'</span>.</p>
        <p>Today, we will walk you through our operational problem identification, our literature survey across IEEE and ACM publications, the research gaps we discovered, our formal problem statement, measurable objectives, and phased execution timeline."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Stand tall, maintain eye contact with all panel members, speak with confident authority, and clearly acknowledge your guide.
      </div>
    </div>
  </div>

  <!-- SLIDE 2 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 2:</span><span class="slide-title">Outline (Item 1: Introduction)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Bhora Dheekshit Kumar</span>
        <span class="tag-time">10s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"To begin, I will introduce the logistical, cognitive, and administrative bottlenecks plaguing university examination valuation centers today, and how Anseris resolves them."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 3 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 3:</span><span class="slide-title">Introduction</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Bhora Dheekshit Kumar</span>
        <span class="tag-time">50s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Every semester, university examination divisions handle tens of thousands of physical, handwritten answer booklets. This traditional manual process is burdened by three critical vulnerabilities:</p>
        <p>1. <span class="speech-highlight">Logistics & Custody Vulnerability:</span> Moving heavy paper bundles between campuses and faculty desks leads to booklet wear, physical misplacement risks, and fragile chain-of-custody tracking.</p>
        <p>2. <span class="speech-highlight">Cognitive Bias & Lack of Anonymity:</span> When examiners see candidate roll numbers, names, or college centers on the front cover, unconscious psychological biases—such as halo effect or regional bias—can inadvertently skew marking objectivity.</p>
        <p>3. <span class="speech-highlight">Manual Tabulation & Arithmetic Overhead:</span> Examiners manually tally per-question marks across 30-page booklets. Human addition errors and missed sub-questions frequently cause student grievances, re-evaluation petitions, and delayed results.</p>
        <p><strong>Our Solution:</strong> We introduce <span class="speech-highlight">Anseris</span>—a centralized digital platform that automates scanned booklet ingestion, enforces 100% blind evaluation through unique barcode decoupling, separates admin and faculty workspaces, and guarantees zero tabulation errors through automated rubric mark validation."</p>
      </div>
      <div class="tip-box">
        <strong>Rubric Target (a) 4M:</strong> Emphasizes the real institutional stakes—transit loss, cognitive bias, and addition errors—demonstrating deep understanding of the problem.
      </div>
      <div class="handoff-box">
        Handoff Cue: "I now hand over to Venkata Surya Karthik to present our literature survey."
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- SLIDE 4 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 4:</span><span class="slide-title">Outline (Item 2: Literature Review)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">8s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Thank you, Dheekshit. I am Venkata Surya Karthik, and I will now walk you through our literature survey synthesizing peer-reviewed research and industrial benchmarks."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 5 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 5:</span><span class="slide-title">Literature Review Overview</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">40s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"To establish a rigorous scientific foundation, we conducted an in-depth survey of six full-length journal papers published between 2021 and 2024 in <strong>IEEE Transactions, ACM TOCS, and Springer</strong>.</p>
        <p>We analyzed three computational domains:</p>
        <p>1. Barcode decoupling and cryptographic watermarking for identity preservation.<br>
        2. Automated mark boundary validation and digital canvas ergonomics.<br>
        3. Dynamic multi-objective scheduling algorithms for evaluator workload balancing.</p>
        <p>We benchmarked commercial systems like TCS iON, MeritTrac, and CodeTantra, identifying major limitations in static allocation and vendor lock-in. We now present single-paper deep dives for all six foundational publications."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Demonstrates that you evaluated both theoretical journal papers AND industry production software.
      </div>
    </div>
  </div>

  <!-- SLIDE 6 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 6:</span><span class="slide-title">Outline (Item 3: Papers 1–6 Deep Dive)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">6s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Here are the single-paper analyses of all six benchmark publications, structured strictly according to the departmental review template."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 7 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 7:</span><span class="slide-title">Literature Review (Paper 1) — Secure On-Screen Marking</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our first reviewed publication is by Patil & Kulkarni (2023) in <em>IEEE Access</em> titled <span class="speech-highlight">'Secure On-Screen Marking System Architecture for University Examinations'</span>.</p>
        <p><strong>Problem Addressed:</strong> Vulnerability of digital marks to database tampering and student identity leaks.</p>
        <p><strong>Methodology:</strong> As shown in the methodology flow, physical booklets are scanned, barcodes are parsed via Tesseract OCR, student identities are encrypted with RSA-2048, and semi-fragile watermarks are embedded across pages before distributing PDFs to evaluators.</p>
        <p><strong>Results & Drawbacks:</strong> Achieved 98.2% barcode extraction accuracy with zero identity leakage. However, we identified high client-side raster decryption latency, single-administrator vulnerability, and lack of vector drawing tools on the scripts."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Highlight the 98.2% extraction accuracy and point out how Anseris eliminates the single-admin vulnerability via dual-controller unsealing.
      </div>
    </div>
  </div>

  <!-- SLIDE 8 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 8:</span><span class="slide-title">Literature Review (Paper 2) — Dynamic Script Allocation</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our second surveyed paper is by Chen, Wang & Zhang (2022) in <em>Computers & Education</em> titled <span class="speech-highlight">'Automated Workload Balancing and Dynamic Script Allocation in Large-Scale Educational Evaluations'</span>.</p>
        <p><strong>Problem Addressed:</strong> Evaluator workload skew causing valuation delays and deadline overruns.</p>
        <p><strong>Methodology:</strong> Formulated workload balancing as a multi-objective optimization problem using a Genetic Algorithm (GA) scheduler to allocate batches from an unallocated script pool to quota-constrained faculty queues.</p>
        <p><strong>Results & Drawbacks:</strong> Demonstrated a 34% reduction in turnaround time with 91% quota satisfaction. However, static upfront allocation fails when faculty face live emergencies, and the algorithm ignores real-time grading velocity variance."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Contrast Chen's static GA model with Anseris's real-time velocity monitoring and emergency re-allocation capability.
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- SLIDE 9 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 9:</span><span class="slide-title">Literature Review (Paper 3) — Vector Marking Workspace</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our third paper is by Kulkarni & Balasubramanian (2024) in <em>IEEE Transactions on Learning Technologies</em> titled <span class="speech-highlight">'Vector-Based Digital Annotation and Ergonomic Marking Workspaces in Academic Assessments'</span>.</p>
        <p><strong>Problem Addressed:</strong> Raster viewer latency and poor ergonomic annotation causing examiner fatigue during long valuation sessions.</p>
        <p><strong>Methodology:</strong> Multi-layer HTML5 Canvas vector tools rendering digital pens, highlighters, and red tick/cross stamps over PDF background rasters, synchronizing rubric score payloads in real-time.</p>
        <p><strong>Results & Drawbacks:</strong> Achieved 2.4× faster script navigation throughput and an 88% usability score (SUS). However, it lacked cryptographic tamper-evident seals on submitted marks and lacked automated upper-limit mark validation."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Highlight that Anseris adopts this 3-zone vector canvas architecture while adding strict mathematical rubric guardrails.
      </div>
    </div>
  </div>

  <!-- SLIDE 10 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 10:</span><span class="slide-title">Literature Review (Paper 4) — Immutable Audit Ledgers</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our fourth publication is by Ramakrishnan, Nair & Menon (2023) in <em>ACM Transactions on Computer Systems</em> titled <span class="speech-highlight">'Immutable Audit Ledgers and Dual-Controller Governance for High-Stakes Certification'</span>.</p>
        <p><strong>Problem Addressed:</strong> Vulnerability of centralized grade databases to insider tampering, score modification, and post-publish changes.</p>
        <p><strong>Methodology:</strong> Every marks entry commit, lock, or revision action triggers sequential SHA-256 cryptographic chaining linked to previous block seals, recorded on an append-only Merkle DAG audit ledger.</p>
        <p><strong>Results & Drawbacks:</strong> Provided 100% tamper detection guarantee with sub-120ms verification latency. However, it suffered from heavy enterprise blockchain infrastructure overhead and lacked integration with examiner frontends."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Emphasize how Anseris integrates SHA-256 cryptographic hash seals directly into the database engine without heavy blockchain overhead.
      </div>
    </div>
  </div>

  <!-- SLIDE 11 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 11:</span><span class="slide-title">Literature Review (Paper 5) — Variance & Moderation</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our fifth reviewed work is by Al-Mansoor & Becker (2021) in <em>Springer Journal of Educational Data Mining</em> titled <span class="speech-highlight">'Statistical Moderation and Evaluator Variance Detection in High-Stakes Assessments'</span>.</p>
        <p><strong>Problem Addressed:</strong> High inter-evaluator scoring variance, lenient vs. strict grading anomalies, and uncalibrated evaluators.</p>
        <p><strong>Methodology:</strong> Parallel blind grading by two independent evaluators (E1, E2) with a statistical ANOVA model triggering delta alerts whenever score discrepancies exceed 15% (|E1 - E2| > 15%).</p>
        <p><strong>Results & Drawbacks:</strong> Flagged 18.4% of scripts for moderation and reduced inter-rater variance by 41%. However, the arbitration workflow was offline and manual, lacking an integrated 3-pane moderator reconciliation workspace."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Note how Anseris solves this by building an interactive 3-pane reconciliation workspace for exam moderators.
      </div>
    </div>
  </div>

  <!-- SLIDE 12 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 12:</span><span class="slide-title">Literature Review (Paper 6) — Identity Vaults</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our sixth paper is by Nair, Raman & Chatterjee (2024) in <em>IEEE Transactions on Dependable and Secure Computing</em> titled <span class="speech-highlight">'Zero-Knowledge Academic Identity Vaults Using Multi-Party Threshold Cryptography'</span>.</p>
        <p><strong>Problem Addressed:</strong> Unilateral identity unmasking by privileged database administrators before evaluation is completed.</p>
        <p><strong>Methodology:</strong> Candidate roll numbers are decoupled at scan time and stored in a PBKDF2-derived AES-256-GCM vault, requiring a dual-controller ceremony with Shamir's (2,3) secret sharing to unseal results.</p>
        <p><strong>Results & Drawbacks:</strong> Guaranteed zero plaintext roll number exposure during active grading. However, it was evaluated strictly in theoretical cryptographic simulation without integration into full-stack examination workflows."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Highlight that Anseris bridges the theory-to-practice gap by integrating this exact dual-controller AES-256-GCM vault into our production system.
      </div>
    </div>
  </div>

  <!-- SLIDE 13 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 13:</span><span class="slide-title">Outline (Item 4: Summary Table)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">6s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Next, I present our comprehensive comparative matrix benchmarking all six surveyed publications."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 14 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 14:</span><span class="slide-title">Summary of Literature Review Table</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Venkata Surya Karthik</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"This comparative matrix benchmarks all six investigated works across model, novelty, and limitations:</p>
        <p>• <strong>[1] Patil (2023):</strong> Identity decoupling at scan time, but lacked vector canvas tools.<br>
        • <strong>[2] Chen (2022):</strong> Genetic Algorithm script balancing, but static quotas ignored live velocity.<br>
        • <strong>[3] Kulkarni (2024):</strong> Canvas digital annotations, but lacked cryptographic audit seals.<br>
        • <strong>[4] Ramakrishnan (2023):</strong> Merkle hash ledgers, but heavy enterprise blockchain overhead.<br>
        • <strong>[5] Al-Mansoor (2021):</strong> Statistical delta alerts (|E1 - E2| > 15%), but lacked 3-pane digital reconciliation.<br>
        • <strong>[6] Nair (2024):</strong> Dual-controller identity vaults, but restricted to theoretical simulation.</p>
        <p>Synthesizing these insights allowed us to pinpoint four concrete research gaps."</p>
      </div>
      <div class="tip-box">
        <strong>Rubric Target (b) 4M:</strong> Flawlessly proves thorough survey of models, novelty, and limitations across 6 top-tier papers.
      </div>
      <div class="handoff-box">
        Handoff Cue: "I now hand over to Rajana Gowtham to articulate our research gaps, problem statement, and objectives."
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- SLIDE 15 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 15:</span><span class="slide-title">Outline (Item 5: Research Gaps)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Rajana Gowtham</span>
        <span class="tag-time">8s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Thank you, Karthik. I am Rajana Gowtham, and I will discuss the distinct research gaps derived from our literature survey."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 16 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 16:</span><span class="slide-title">Research Gaps</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Rajana Gowtham</span>
        <span class="tag-time">45s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"From our extensive literature survey, we identified four critical gaps that current systems fail to resolve:</p>
        <p>1. <span class="speech-highlight">Plaintext Identities & Vulnerability:</span> Existing systems store student roll numbers in accessible database fields, exposing the grading process to internal compromise and evaluator bias.</p>
        <p>2. <span class="speech-highlight">Rigid Script Allocation:</span> Current allocation algorithms assign flat quotas upfront without adapting to real-time evaluator turnaround speeds, pending backlogs, or impending deadlines.</p>
        <p>3. <span class="speech-highlight">Human Tabulation Errors:</span> Evaluator portals still rely on manual mark summation, leading to addition errors, missing question evaluations, and rubric over-marking.</p>
        <p>4. <span class="speech-highlight">Suboptimal Evaluator UX:</span> Standard PDF viewers lack smooth, low-latency vector pens, correction stamps, and contextual rubric guardrails needed for effortless digital marking.</p>
        <p>These four gaps directly informed our problem statement and project objectives."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Enumerate the 4 gaps clearly. This proves your project addresses unsolved technical voids.
      </div>
    </div>
  </div>

  <!-- SLIDE 17 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 17:</span><span class="slide-title">Outline (Item 6: Problem Statement)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Rajana Gowtham</span>
        <span class="tag-time">8s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Next, I will present our formal problem statement, reviewed and approved by our project guide Dr. P. Chandra Sekhar sir."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 18 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 18:</span><span class="slide-title">Problem Statement</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Rajana Gowtham</span>
        <span class="tag-time">50s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our problem statement is formally defined as:</p>
        <p><em>'To design, develop, and deploy a secure, centralized digital examination evaluation platform (Anseris) that replaces error-prone manual grading workflows by automating the ingestion, organization, and barcode-driven anonymization of scanned answer scripts, providing role-differentiated interfaces for administrators and faculty, eliminating tabulation errors through automated mark validation, and optimizing institutional efficiency through dynamic workload balancing, real-time progress monitoring, and scalable academic analytics.'</em></p>
        <p>This statement rests on four foundational pillars:</p>
        <p>• <strong>Barcode Anonymity:</strong> Cryptographic separation of student identities from evaluation screens.<br>
        • <strong>Role-Differentiated Portals:</strong> Specialized interfaces for exam controllers and evaluators.<br>
        • <strong>Automated Mark Validation:</strong> Guaranteed mathematical bounds checking per question rubric.<br>
        • <strong>Intelligent Administration:</strong> Live telemetry, bottleneck detection, and dynamic quota balancing."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Recite the statement fluidly without looking down. Emphasize the four foundational pillars.
      </div>
    </div>
  </div>

  <!-- SLIDE 19 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 19:</span><span class="slide-title">Outline (Item 7: Research Objectives)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Rajana Gowtham</span>
        <span class="tag-time">8s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"I will now articulate our four core project objectives, designed to be specific, measurable, achievable, relevant, and time-bound."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 20 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 20:</span><span class="slide-title">Project Objectives</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">Rajana Gowtham</span>
        <span class="tag-time">50s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Every objective maps directly to one of our identified research gaps:</p>
        <p>• <span class="speech-highlight">Objective 1 (Barcode Ingestion & Anonymity Vault):</span> Build an automated scanning and indexing pipeline that binds scanned booklets to unique barcode tokens, ensuring 100% blind evaluation.</p>
        <p>• <span class="speech-highlight">Objective 2 (Role-Differentiated Portals):</span> Develop responsive, authenticated portals giving administrators bird's-eye operational control and evaluators a dedicated, distraction-free marking station.</p>
        <p>• <span class="speech-highlight">Objective 3 (Automated Mark Validation & Tabulation):</span> Construct an interactive PDF marking workspace with per-question scoring, automated step increments, and zero-error total calculation that completely eliminates manual math mistakes.</p>
        <p>• <span class="speech-highlight">Objective 4 (Administrative Intelligence & Analytics):</span> Implement automated barcode recognition, dynamic workload balancing algorithms, live SLA telemetry, and cohort academic performance distributions."</p>
      </div>
      <div class="tip-box">
        <strong>Rubric Target (c) 4M:</strong> Proves exact 1-to-1 alignment between Gaps, Problem Statement, and Objectives.
      </div>
      <div class="handoff-box">
        Handoff Cue: "I now hand over to Pethakamsetti Samba Srinivasu to present our work breakdown, timeline, and action plan."
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- SLIDE 21 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 21:</span><span class="slide-title">Outline (Item 8: Workplan & Timeline)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Samba Srinivasu</span>
        <span class="tag-time">8s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Thank you, Gowtham. I am Pethakamsetti Samba Srinivasu, and I will present our project work breakdown structure, task ownership, and proposed timeline."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 22 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 22:</span><span class="slide-title">Workplan and Proposed Timeline</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Samba Srinivasu</span>
        <span class="tag-time">50s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"As shown in our timeline matrix, our project tasks are logically structured and allocated based on individual team competencies:</p>
        <p>• <strong>Problem Identification, Workplan, & Requirement Analysis:</strong> Completed collaboratively by all four team members (100% in September).<br>
        • <strong>Literature Survey:</strong> Executed by Bhora Dheekshit Kumar and P. Venkata Surya Karthik across academic databases (100%).<br>
        • <strong>Project Objectives & Formal Specifications:</strong> Formulated by Rajana Gowtham and myself (100%).<br>
        • <strong>Technology Stack & Algorithm Identification:</strong> Spearheaded by our team lead Bhora Dheekshit Kumar, currently at 95%.<br>
        • <strong>System Architecture & DFD/UML Design:</strong> Led by P. Venkata Surya Karthik, currently at 90%.<br>
        • <strong>Proposed Methodology & Evaluation Workflow:</strong> Authored by myself, currently at 85%.</p>
        <p>This positions us comfortably at <strong>75% overall completion for Phase 1</strong>, well on track for complete closure and prototype demonstration in October and November."</p>
      </div>
      <div class="tip-box">
        <strong>Rubric Target (d) & (e) 4M + 4M:</strong> Explicitly shows individual accountability, completion percentages, and milestone dates.
      </div>
    </div>
  </div>

  <!-- SLIDE 23 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 23:</span><span class="slide-title">Outline (Item 9: Action Plan)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Samba Srinivasu</span>
        <span class="tag-time">8s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Next, I will outline our structured 4-phase technical action plan moving forward."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 24 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 24:</span><span class="slide-title">Further Plan of Action</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Samba Srinivasu</span>
        <span class="tag-time">50s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Our technical execution roadmap spans four sequential, modular phases:</p>
        <p>• <span class="speech-highlight">Phase 1: Ingestion & Barcode Anonymity:</span> Finalizing automated multi-page PDF batch processing, barcode extraction, and encrypted identity vault mappings.</p>
        <p>• <span class="speech-highlight">Phase 2: Dynamic Allocation & Balancing:</span> Implementing five distinct distribution algorithms—Equal Split, Capacity-Based, Velocity-Weighted, Deadline-Aware, and Multi-Objective optimization—including real-time re-allocation for emergency transfers.</p>
        <p>• <span class="speech-highlight">Phase 3: Digital Faculty Workspace:</span> Developing a vector-accelerated canvas evaluation station featuring per-question mark entry, rubric limit validation, and automated total calculation.</p>
        <p>• <span class="speech-highlight">Phase 4: Progress Analytics & Audit:</span> Deploying real-time evaluation telemetry, velocity sparklines, anomaly queues, and exportable grade sheets.</p>
        <p>This modular approach guarantees isolated testing, high code maintainability, and predictable delivery."</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Conveys advanced engineering design: modular architecture and decoupled subsystems.
      </div>
    </div>
  </div>

  <!-- SLIDE 25 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 25:</span><span class="slide-title">References</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Samba Srinivasu</span>
        <span class="tag-time">20s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"All our background literature and methodological baselines are strictly formatted according to IEEE standards, citing publications from <em>IEEE Access</em>, <em>Computers & Education</em>, <em>IEEE Transactions on Learning Technologies</em>, and <em>ACM Transactions on Computer Systems</em>."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 26 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 26:</span><span class="slide-title">Outline (Item 10: Disclosure Statements)</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Samba Srinivasu</span>
        <span class="tag-time">8s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"Finally, we conclude with our formal academic disclosure statements."</p>
      </div>
    </div>
  </div>

  <!-- SLIDE 27 -->
  <div class="slide-card">
    <div class="slide-header">
      <div><span class="slide-num">Slide 27:</span><span class="slide-title">Disclosure Statements & Conclusion</span></div>
      <div class="slide-meta">
        <span class="tag-speaker">P. Samba Srinivasu & Dheekshit</span>
        <span class="tag-time">30s</span>
      </div>
    </div>
    <div class="slide-body">
      <div class="speech-box">
        <p>"We formally declare that:</p>
        <p>1. We will maintain strict academic honesty by doing our own authentic work and avoiding plagiarism, cheating, and falsifying information.<br>
        2. We will properly acknowledge and cite all academic and software sources we utilize.<br>
        3. We will use institutional resources responsibly and solely for authorized academic activities.</p>
        <p>With this, we conclude our Review-1 presentation. We sincerely thank our guide <strong>Dr. P. Chandra Sekhar sir</strong> and the esteemed panel. We warmly welcome your questions and feedback. Thank you!"</p>
      </div>
      <div class="tip-box">
        <strong>Reviewer Tip:</strong> Deliver with clear voice projection. All 4 members step forward together to face the Q&A panel.
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- Q&A DEFENSE CHEAT SHEET -->
  <div class="section-title">Panel Reviewer Q&A Defense Sheet (Tough Questions & Model Answers)</div>

  <div class="qa-card">
    <div class="qa-question">Q1: "Why can't universities simply use existing Learning Management Systems like Google Classroom, Canvas, or Moodle?"</div>
    <div class="qa-answer">
      <strong>Winning Answer:</strong> "Respected sir/madam, LMS platforms are designed for coursework assignment submissions, not for high-stakes, anonymous university examinations. Specifically: (1) LMS interfaces display student names, roll numbers, and emails on the grading screen, completely violating blind evaluation; (2) They lack automated high-speed physical scan ingestion, barcode parsing, and cover-page suppression; and (3) They do not provide automated question-wise rubric validation or dynamic evaluator workload balancing. Anseris is purpose-built as an enterprise examination governance suite."
    </div>
  </div>

  <div class="qa-card">
    <div class="qa-question">Q2: "How does your barcode anonymization prevent faculty from knowing student identities?"</div>
    <div class="qa-answer">
      <strong>Winning Answer:</strong> "At scan ingestion, physical booklets are digitized and parsed. The system extracts the barcode, associates the script with an opaque pseudo-random token (e.g., <code>ANON-24OS-XXXX</code>), and physically suppresses the cover page containing student roll numbers. In the database, the mapping between the roll number and barcode is encrypted using AES-256-GCM in an isolated Identity Vault. Evaluators only see the anonymous token. Only upon completion of all evaluations and dual-controller authorization can the vault be decrypted for result publishing."
    </div>
  </div>

  <div class="qa-card">
    <div class="qa-question">Q3: "What if an evaluator falls ill or evaluates too slowly?"</div>
    <div class="qa-answer">
      <strong>Winning Answer:</strong> "That is precisely why we developed our <strong>Dynamic Allocation Engine</strong> with emergency re-allocation capability. The coordinator dashboard monitors real-time faculty grading velocity and pending deadlines. If an evaluator faces an emergency, the coordinator can trigger an emergency script re-allocation, which moves un-evaluated scripts to peers with spare capacity, automatically balances loads, updates schedules, and signs a tamper-proof SHA-256 audit entry."
    </div>
  </div>

  <div class="qa-card">
    <div class="qa-question">Q4: "How does automated mark validation eliminate tabulation errors?"</div>
    <div class="qa-answer">
      <strong>Winning Answer:</strong> "In manual grading, examiners add marks by hand across 20–30 pages, which frequently causes simple arithmetic totaling mistakes or missing sub-questions. In Anseris, the scoring panel is locked to the official question paper rubric. If Question 1(a) has a maximum of 5 marks, the evaluator cannot enter 6; the interface prevents over-marking and increments in precise 0.5-step intervals. The total score, percentage, and section subtotals are computed instantaneously and deterministically by the system, eliminating 100% of human addition errors."
    </div>
  </div>

  <div class="qa-card">
    <div class="qa-question">Q5: "What technology stack are you using and why?"</div>
    <div class="qa-answer">
      <strong>Winning Answer:</strong> "We selected a 100% open-source, production-grade stack: (1) <strong>Backend:</strong> Python FastAPI and SQLAlchemy for high-concurrency, asynchronous REST APIs with strict Pydantic type validation; (2) <strong>Frontend:</strong> React 19, TypeScript, and Tailwind CSS for a responsive 3-zone workspace; (3) <strong>Database:</strong> SQLite with WAL mode for zero-setup local deployment, migration-ready for PostgreSQL; (4) <strong>Document Engine:</strong> PyPDF and OpenCV for reliable PDF splitting, barcode parsing, and page masking."
    </div>
  </div>

  <div class="qa-card">
    <div class="qa-question">Q6: "What is your tangible progress today, and what will you demonstrate in Review-2?"</div>
    <div class="qa-answer">
      <strong>Winning Answer:</strong> "For Review-1, we have finalized requirement analysis, literature survey, database schema design, and architectural mockups, representing 75% completion of Phase 1. For Review-2, we will demonstrate the functional end-to-end prototype: live PDF booklet upload, automated barcode decoupling, the 3-zone faculty evaluation interface with live mark validation, and the administrator allocation dashboard."
    </div>
  </div>

</body>
</html>
"""

    html_file = os.path.abspath('speaker_notes.html')
    pdf_file = os.path.abspath('Anseris_Review_1_Speaker_Notes.pdf')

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
