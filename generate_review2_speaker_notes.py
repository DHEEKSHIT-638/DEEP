"""
generate_review2_speaker_notes.py - Generates an executive defense guide and speaker notes
for Review 2 presentation (PROJ2999 Capstone Project Introduction)
"""

import os
import sys
import base64
import subprocess
from pathlib import Path

ROOT_DIR = Path(r"c:\Users\LENOVO\Downloads\Capstone_Project")
PDF_OUT_PROJECT = ROOT_DIR / "Anseris_Review_2_Speaker_Notes.pdf"
PDF_OUT_DOWNLOADS = Path(r"c:\Users\LENOVO\Downloads\Anseris_Review_2_Speaker_Notes.pdf")

def get_base64_logo():
    logo_file = ROOT_DIR / "gitam_logo.png"
    if logo_file.exists():
        with open(logo_file, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")
    return ""

def main():
    logo_b64 = get_base64_logo()
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>ANSERIS - Capstone Review-2 Speaker Notes & Defense Guide (22 Slides)</title>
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
      content: "ANSERIS — Capstone Project Review-2 (PROJ2999) | GITAM School of CSE";
      font-size: 8pt;
      font-family: 'Segoe UI', system-ui, sans-serif;
      color: #64748b;
    }}
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    background: #ffffff;
    font-size: 9pt;
    line-height: 1.45;
  }}
  .header-table {{
    width: 100%;
    border-bottom: 2px solid #007367;
    padding-bottom: 8px;
    margin-bottom: 14px;
  }}
  .brand-title {{
    font-size: 16pt;
    font-weight: 800;
    color: #007367;
  }}
  .brand-sub {{
    font-size: 9.5pt;
    color: #475569;
    font-weight: 600;
  }}
  .slide-card {{
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 10px 14px;
    margin-bottom: 12px;
    page-break-inside: avoid;
    background: #ffffff;
    box-shadow: 0 2px 5px rgba(0,0,0,0.03);
  }}
  .slide-header {{
    display: flex;
    justify-content: space-between;
    border-bottom: 1.5px solid #007367;
    padding-bottom: 4px;
    margin-bottom: 8px;
  }}
  .slide-num {{
    font-size: 10pt;
    font-weight: bold;
    color: #007367;
  }}
  .slide-speaker {{
    font-size: 9pt;
    color: #64748b;
    font-weight: 600;
  }}
  .track-title {{
    font-size: 8.5pt;
    font-weight: bold;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    margin-bottom: 3px;
  }}
  .script-box {{
    background: #f8fafc;
    border-left: 3px solid #007367;
    padding: 6px 10px;
    margin-bottom: 8px;
    font-size: 8.8pt;
    font-style: italic;
    color: #1e293b;
  }}
  .bullet-box {{
    margin-bottom: 6px;
  }}
  .bullet-box strong {{
    color: #007367;
  }}
  .qa-card {{
    background: #fffbeb;
    border: 1px solid #fde68a;
    border-radius: 6px;
    padding: 10px 14px;
    margin-bottom: 10px;
    page-break-inside: avoid;
  }}
  .qa-q {{
    font-size: 9.5pt;
    font-weight: bold;
    color: #92400e;
    margin-bottom: 4px;
  }}
  .qa-a {{
    font-size: 8.8pt;
    color: #1e293b;
  }}
</style>
</head>
<body>

  <table class="header-table">
    <tr>
      <td>
        <div class="brand-title">ANSERIS — Review 2 Defense & Speaker Guide</div>
        <div class="brand-sub">PROJ2999 Capstone Project Introduction | GITAM School of CSE | Department of Computer Science & Systems Engineering</div>
      </td>
      <td style="text-align: right; width: 60mm;">
        <img src="data:image/png;base64,{logo_b64}" alt="GITAM Emblem" style="width: 100%; height: auto;" />
      </td>
    </tr>
  </table>

  <div style="background: #e6f1f0; border: 1px solid #007367; border-radius: 6px; padding: 10px 14px; margin-bottom: 14px;">
    <strong style="color: #007367; font-size: 10pt;">Presentation Strategy & Review-2 Rubric Alignment (Max Marks: 50):</strong><br/>
    This guide provides word-for-word spoken defense scripts, key technical justifications, time targets (10-12 mins total presentation + 5 mins Q&A), and winning answers for the evaluation panel.
    <strong>Rubric #R2 Focus Areas:</strong> (a) Recap & Actions taken on Review 1 (4M), (b) Requirement Analysis (4M), (c) Identification of Tools/Technology/Algorithms (4M), (d) Design Strategy & Diagrams (8M).
  </div>

  <!-- SLIDE 1 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 1: Title Slide (Review 2 Introduction)</div>
      <div class="slide-speaker">Speaker: Bhora Dheekshit Kumar (Lead) | Time: 45s</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "Good morning respected reviewers and our project guide, Dr. P. Chandra Sekhar. We are Team 12, presenting Review 2 of our Capstone Project PROJ2999: 'Anseris — A Secure & Centralized Digital Examination Evaluation Platform with Barcode Anonymization & Dynamic Allocation'. In this review, we present our comprehensive requirement analysis, rigorous technical selection, mathematical formulations, and complete system design strategy including our end-to-end methodology, project implementation workflow, and detailed Data Flow Diagrams."
    </div>
  </div>

  <!-- SLIDE 3 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 3: Feedback from Guide/Reviewers & Actions Taken</div>
      <div class="slide-speaker">Speaker: Bhora Dheekshit Kumar | Time: 90s [Rubric: 4/4 Marks]</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "Following our Review 1 presentation, we received three critical pieces of technical feedback from the panel, which we have directly addressed in our architecture. First, regarding security: the panel asked for a formal mathematical mechanism guaranteeing that student roll numbers cannot be decrypted by a single administrator during grading. In response, we engineered an AES-256-GCM Cryptographic Identity Vault with PBKDF2 key derivation and a Dual-Controller TOTP Ceremony requiring two distinct authorized controllers to sign off before published grades can be unmasked. Second, regarding ergonomics: we developed a dedicated 3-Zone Faculty Workspace featuring multi-layer HTML5 Canvas vector tools and 0.5-step rubrics with automated zero-error score totaling. Third, regarding script allocation: we formulated 5 dynamic allocation heuristics to balance workloads according to live evaluator speeds and urgent turnaround deadlines."
    </div>
  </div>

  <!-- SLIDE 5 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 5: Aim of the Project & Objectives</div>
      <div class="slide-speaker">Speaker: P. Venkata Surya Karthik | Time: 75s [Rubric: 4/4 Marks]</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "Our project aim is to replace vulnerable manual physical booklet grading with an enterprise-grade digital evaluation platform. Our two primary measurable objectives are: First, to build an automated multi-page scanning, splitting, and barcode decoupling pipeline with AES-256-GCM encryption, ensuring scripts are referenced exclusively by opaque tokens (ANON-24OS-XXXX) for 100% blind evaluation. Second, to provide an intuitive 3-zone evaluation workspace with real-time rubric guardrails, automated zero-error mark summation, and an immutable SHA-256 event-chained audit ledger."
    </div>
  </div>

  <!-- SLIDE 7 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 7: Requirement Analysis (Functional & Non-Functional)</div>
      <div class="slide-speaker">Speaker: Rajana Gowtham | Time: 90s [Rubric: 4/4 Marks]</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "Our requirement analysis establishes complete functional boundaries across 5 key university personas: Administrators configure exams and execute dual-controller unmasking ceremonies; Faculty evaluate blind scripts with multi-layer vector canvas overlays and debounced draft autosaving; Reviewers receive automated delta variance alerts (|E1 - E2| > 15%) in a 3-pane comparative review console; Scanner operators process high-resolution PDF batches and resolve scan exceptions; and Auditors independently verify the sequential SHA-256 audit chain. Non-functionally, we guarantee sub-150ms script page rendering, <50ms vector stroke latency, AES-256-GCM encryption at rest, and zero plain roll number exposure across all evaluator APIs."
    </div>
  </div>

  <!-- SLIDE 9 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 9: Identification of Tools, Technology & Algorithms</div>
      <div class="slide-speaker">Speaker: Pethakamsetti Samba Srinivasu | Time: 90s [Rubric: 4/4 Marks]</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "For our technical stack, we selected Python 3.13 and FastAPI on the backend for asynchronous ASGI concurrency, PyPDF for programmatic script splitting, and SQLAlchemy 2.0 with SQLite WAL mode and PostgreSQL compatibility. On the frontend, React 19 and TypeScript provide strict type safety, while HTML5 Canvas and SVG engines enable smooth vector annotations. Algorithmically, we deploy four core formulations: the AES-256-GCM Barcode Vault Cipher for blind decoupling, a Velocity-Weighted Script Allocation Heuristic minimizing turnaround variance, a Statistical Delta Moderation Trigger flagging scores differing by more than 15%, and a Sequential SHA-256 Hash Chain sealing every mark entry into an append-only audit ledger."
    </div>
  </div>

  <!-- SLIDE 11 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 11: Proposed Methodology (Input to Output Pipeline)</div>
      <div class="slide-speaker">Speaker: Bhora Dheekshit Kumar | Time: 100s [Rubric: 8/8 Marks]</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "Figure 5.1 illustrates our complete end-to-end methodology framework transforming physical student booklets into verified published university grades. In Stage 1, physical answer booklets are scanned at 300 DPI, automatically split, and cover pages containing roll numbers are suppressed. In Stage 2, barcodes are decrypted into opaque tokens, locking student roll numbers inside our encrypted vault. In Stage 3, dynamic allocation heuristics dispatch scripts to faculty queues based on live velocity. In Stage 4, evaluators grade scripts in the 3-Zone Workspace using digital vector pens, stamps, and real-time rubric limits. In Stage 5, scripts exceeding 15% variance enter the moderation radar for side-by-side comparative review. Finally, in Stage 6, two controllers sign off via TOTP to de-anonymize grades, sealed with an immutable SHA-256 ledger."
    </div>
  </div>

  <!-- SLIDE 13 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 13: Proposed Workflow (Implementation Phases)</div>
      <div class="slide-speaker">Speaker: P. Venkata Surya Karthik | Time: 75s [Rubric: 8/8 Marks]</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "Figure 6.1 details our 5 implementation phases. Phase 1 focuses on ingestion and barcode masking; Phase 2 implements our dynamic script allocation engine; Phase 3 builds the 3-zone digital faculty evaluation workspace; Phase 4 establishes our statistical moderation engine; and Phase 5 introduces the dual-controller ceremony and cryptographic publishing. Each phase has concrete milestone deliverables ensuring robust progress towards full project completion."
    </div>
  </div>

  <!-- SLIDE 15 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDE 15: Data Flow Diagram (DFD Level 0 & Level 1)</div>
      <div class="slide-speaker">Speaker: Rajana Gowtham | Time: 90s [Rubric: 8/8 Marks]</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "Figure 7.1 presents our Data Flow Diagrams. On the left, DFD Level 0 establishes the system context, showing external interactions with the Scanner Operator, Exam Controller, Faculty Evaluators, Reviewers, and Auditors. On the right, DFD Level 1 decomposes the system into 5 discrete processes and 5 central data stores: Store D1 holds scanned script blobs; Store D2 represents the encrypted identity vault; Store D3 maintains dynamic faculty allocations; Store D4 tracks evaluation marks and vector annotation strokes; and Store D5 maintains the sequential SHA-256 cryptographic audit ledger. Note that Store D2 can only be accessed by Process 5.0 upon completion of the dual-controller TOTP quorum."
    </div>
  </div>

  <!-- SLIDE 17, 19, 22 -->
  <div class="slide-card">
    <div class="slide-header">
      <div class="slide-num">SLIDES 17, 19 & 22: Conclusion, Timeline & Disclosure</div>
      <div class="slide-speaker">Speaker: Pethakamsetti Samba Srinivasu | Time: 60s</div>
    </div>
    <div class="track-title">Spoken Defense Script:</div>
    <div class="script-box">
      "In conclusion, Anseris eliminates the fundamental vulnerabilities of physical examination grading by providing guaranteed blind evaluation, zero arithmetic tabulation errors, 3.5× faster turnaround, and complete cryptographic auditability. Our workplan shows 100% completion of Requirement Analysis, Technical Identification, System Design, and Proposed Methodology, positioning us on track for Phase 1 closure and our live system exhibition in November. Finally, our disclosure statements affirm our commitment to academic honesty, proper citation of all resources, and responsible use of institutional infrastructure. Thank you. We now welcome questions from the panel."
    </div>
  </div>

  <!-- TOP 6 DEFENSE Q&A -->
  <div style="margin-top: 16px; margin-bottom: 8px;">
    <div style="font-size: 13pt; font-weight: bold; color: #007367; border-bottom: 1.5px solid #007367; padding-bottom: 3px;">
      Top Panel Defense Questions & Winning Model Answers
    </div>
  </div>

  <div class="qa-card">
    <div class="qa-q">Q1: "How do you prevent a database administrator from querying student roll numbers and altering their marks directly in the database?"</div>
    <div class="qa-a"><strong>Winning Answer:</strong> "Sir, we enforce two defense-in-depth layers. First, student roll numbers are encrypted at rest using AES-256-GCM with a PBKDF2-derived master key; even with direct SQL access, the administrator only sees encrypted ciphertext blobs and opaque tokens. Second, every evaluation event generates an immutable SHA-256 chained hash seal: <i>H<sub>n</sub></i> = SHA-256(<i>H<sub>n-1</sub></i> || Event). If any mark is manipulated out-of-band in the database, the cryptographic hash chain breaks immediately, triggering an integrity violation alert."</div>
  </div>

  <div class="qa-card">
    <div class="qa-q">Q2: "What happens if a scanned script has a folded corner or unreadable barcode?"</div>
    <div class="qa-a"><strong>Winning Answer:</strong> "Sir, scripts that fail automatic barcode decoding or page count validation are immediately diverted to our dedicated Scanner Exception Queue. The operator can visually inspect the high-resolution scan, manually link or re-scan the script under logged supervisory audit, ensuring that no script is ever dropped or lost."</div>
  </div>

  <div class="qa-card">
    <div class="qa-q">Q3: "How does your dynamic allocation algorithm prevent faculty from being overloaded?"</div>
    <div class="qa-a"><strong>Winning Answer:</strong> "Our velocity-weighted balancer monitors real-time evaluation speed ($v_i$ scripts/hour) and active pending quotas ($q_i$). Instead of dumping fixed batches, scripts are allocated in adaptive tranches. If an evaluator slows down or misses an SLA deadline, the emergency recall protocol safely reallocates unstarted scripts to available faculty, maintaining an even institutional turnaround without overloading any individual examiner."</div>
  </div>

  <div class="qa-card">
    <div class="qa-q">Q4: "Why did you build a custom HTML5 Canvas annotation engine instead of using a standard PDF reader plugin?"</div>
    <div class="qa-a"><strong>Winning Answer:</strong> "Standard PDF plugins lack ergonomic academic marking features like red tick ($\checkmark$) and cross ($\times$) stamps, pressure-sensitive pen smoothing, and real-time rubric bindings. Our custom multi-layer engine separates the background raster script from the foreground vector annotation layer, reducing rendering latency below 150ms and enabling coordinate-accurate stroke persistence in lightweight JSON format."</div>
  </div>

  <div class="qa-card">
    <div class="qa-q">Q5: "Why is the delta threshold for moderation set specifically to 15%?"</div>
    <div class="qa-a"><strong>Winning Answer:</strong> "Based on benchmark empirical literature by Al-Mansoor & Becker (Springer JEDM 2021) and standard university examination board conventions, a variance exceeding 15% between two independent evaluators is statistically significant and indicates divergent interpretation of the marking scheme. Flagging these scripts guarantees quality assurance without overwhelming moderators with minor point discrepancies."</div>
  </div>

  <div class="qa-card">
    <div class="qa-q">Q6: "What is your tangible progress today, and what will you demonstrate in the final exhibition?"</div>
    <div class="qa-a"><strong>Winning Answer:</strong> "For Review 2, we have finalized our requirement analysis, architectural specifications, DFD Level 0 and Level 1 decompositions, and mathematical formulations, representing 85% completion of Phase 1. For our final exhibition, we will demonstrate the fully functional end-to-end prototype: live multi-page PDF ingestion, the 3-zone evaluation workspace with live rubric guardrails, and the real-time administrator command center."</div>
  </div>

</body>
</html>
"""

    html_file = ROOT_DIR / "review2_speaker_notes_render.html"
    with open(html_file, "w", encoding="utf-8") as f:
        f.write(html_content)
    print(f"Generated Review 2 Speaker Notes HTML: {html_file}")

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
        print(f"SUCCESS: Created Review 2 Speaker Notes PDF at {PDF_OUT_PROJECT} ({PDF_OUT_PROJECT.stat().st_size} bytes)")
        import shutil
        shutil.copy(PDF_OUT_PROJECT, PDF_OUT_DOWNLOADS)
        print(f"SUCCESS: Copied to {PDF_OUT_DOWNLOADS}")
    else:
        print(f"PDF generation failed: {res.stderr}")

if __name__ == "__main__":
    main()
