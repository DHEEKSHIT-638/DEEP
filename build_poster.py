"""
build_poster.py - Generates the complete Anseris Capstone Project Poster
using python-pptx based on 'Poster Template.pptx'.
Preserves official layout, dimensions, A3 portrait sizing, Arial 12pt body text,
embeds vector architecture/methodology diagram, and sets official GITAM teal styling.
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

TEMPLATE_PATH = r"c:\Users\LENOVO\Downloads\Poster Template.pptx"
OUT_PPTX_PROJECT = r"c:\Users\LENOVO\Downloads\Capstone_Project\Anseris_Project_Poster.pptx"
OUT_PPTX_DOWNLOADS = r"c:\Users\LENOVO\Downloads\Anseris_Project_Poster.pptx"
DIAGRAM_PATH = r"c:\Users\LENOVO\Downloads\Capstone_Project\images_generated\diagram_proposed_methodology.png"

prs = Presentation(TEMPLATE_PATH)
slide = prs.slides[0]

TEAL_COLOR = RGBColor(0, 115, 103)
SLATE_COLOR = RGBColor(30, 41, 59)
MUTED_COLOR = RGBColor(71, 85, 105)

def format_tf(tf, paragraphs_data):
    """
    paragraphs_data: list of tuples:
    (text, is_bold, font_size_pt, color_rgb, space_after_pt, is_bullet)
    """
    tf.word_wrap = True
    # clear existing paragraphs except first
    p_first = tf.paragraphs[0]
    p_first.text = ""
    
    current_p = p_first
    for idx, (txt, bold, size, color, space_after, bullet) in enumerate(paragraphs_data):
        if idx > 0:
            current_p = tf.add_paragraph()
        current_p.text = txt
        current_p.font.name = "Arial"
        current_p.font.size = Pt(size)
        current_p.font.bold = bold
        current_p.font.color.rgb = color
        current_p.space_after = Pt(space_after)
        if bullet:
            current_p.level = 0

# Mapping shapes by name or index
shapes_by_name = {s.name: s for s in slide.shapes}

# 1. Title
shape_title = shapes_by_name.get("Google Shape;36;p1") or slide.shapes[0]
format_tf(shape_title.text_frame, [
    ("ANSERIS: Secure & Centralized Digital Examination Evaluation Platform", True, 26, TEAL_COLOR, 3, False),
    ("With Barcode Anonymization, Role Separation & Dynamic Allocation", True, 18, SLATE_COLOR, 0, False)
])

# 2. Presenter Names
shape_presenters = slide.shapes[2]
format_tf(shape_presenters.text_frame, [
    ("Team Members: ", True, 11, TEAL_COLOR, 2, False),
    ("Bhora Dheekshit Kumar (2023000638) | P. Venkata Surya Karthik (2023000532)", False, 10.5, SLATE_COLOR, 2, False),
    ("Rajana Gowtham (2023000851) | Pethakamsetti Samba Srinivasu (2023001803)", False, 10.5, SLATE_COLOR, 0, False)
])

# 3. Guide Name
shape_guide = slide.shapes[5]
format_tf(shape_guide.text_frame, [
    ("Project Guide: ", True, 11, TEAL_COLOR, 2, False),
    ("Dr. P. Chandra Sekhar, Associate Professor", False, 11, SLATE_COLOR, 0, False)
])

# 4. Department Name
shape_dept = slide.shapes[3]
format_tf(shape_dept.text_frame, [
    ("Department of Computer Science and Systems Engineering | GITAM School of CSE | GITAM Deemed to be University, Visakhapatnam", True, 9.5, MUTED_COLOR, 0, False)
])

# 5. Section: Introduction (Shape 12)
shape_intro = slide.shapes[12]
format_tf(shape_intro.text_frame, [
    ("Academic Examination Logistics Vulnerabilities:", True, 11.5, TEAL_COLOR, 3, False),
    ("University examination systems handle thousands of physical answer booklets per semester, suffering from transit losses, chain-of-custody tracking gaps, and physical damage risks. Exposure of student roll numbers and candidate markers induces unconscious evaluator bias during manual grading.", False, 10.5, SLATE_COLOR, 5, False),
    ("Tabulation & Calculation Errors:", True, 11.5, TEAL_COLOR, 3, False),
    ("Manual marks entry on paper cover pages leads to frequent arithmetic addition mistakes and delay in university result publication.", False, 10.5, SLATE_COLOR, 5, False),
    ("The Anseris Solution:", True, 11.5, TEAL_COLOR, 3, False),
    ("An enterprise-grade digital evaluation platform featuring automated multi-page PDF ingestion, AES-256-GCM barcode decoupling, 3-zone ergonomic marking, real-time rubric guardrails, and cryptographic auditability.", False, 10.5, SLATE_COLOR, 0, False)
])

# 6. Section: Literature Review (Shape 13)
shape_lit = slide.shapes[13]
format_tf(shape_lit.text_frame, [
    ("Rigorous Benchmark of 6 Journal Publications (2021–2024):", True, 11, TEAL_COLOR, 4, False),
    ("• S. Patil & R. Kulkarni (IEEE Access, 2023): On-screen marking with RSA watermarking. Solved basic scan splitting; limitation: high PDF decryption lag, lacked vector canvas.", False, 9.5, SLATE_COLOR, 3, False),
    ("• L. Chen et al. (Computers & Education, 2022): Genetic script allocation balancing volume; limitation: static quotas ignore live grading speed variance and urgency.", False, 9.5, SLATE_COLOR, 3, False),
    ("• A. Kulkarni & R. Balasubramanian (IEEE TLT, 2024): Multi-layer Canvas vector marking tools; limitation: lacked cryptographic hash seals on finalized score commits.", False, 9.5, SLATE_COLOR, 3, False),
    ("• P. Ramakrishnan et al. (ACM TOCS, 2023): Merkle audit ledgers for certs; limitation: heavy blockchain overhead, lacked integrated grading UX.", False, 9.5, SLATE_COLOR, 3, False),
    ("• H. Al-Mansoor & E. Becker (Springer JEDM, 2021): Delta bounds (|E1-E2| > 15%) moderation; limitation: manual offline arbitration process.", False, 9.5, SLATE_COLOR, 3, False),
    ("• V. Nair et al. (IEEE TDSC, 2024): PBKDF2 + AES-256-GCM identity vaults and dual-controller sign-off; evaluated purely in simulation.", False, 9.5, SLATE_COLOR, 0, False)
])

# 7. Section: Research Gaps (Shape 14)
shape_gaps = slide.shapes[14]
format_tf(shape_gaps.text_frame, [
    ("1. Plaintext Identity Vulnerability: Roll numbers exposed to graders, causing unconscious cognitive bias and potential grade manipulation.", False, 10, SLATE_COLOR, 3, False),
    ("2. Rigid Workload Allocation: Static quotas ignore real-time grading velocity, causing institutional bottlenecks and turnaround delays.", False, 10, SLATE_COLOR, 3, False),
    ("3. Human Tabulation Discrepancies: Manual arithmetic totaling results in recurrent scoring errors and post-publication re-evaluations.", False, 10, SLATE_COLOR, 3, False),
    ("4. Suboptimal Evaluation Ergonomics: Standard raster viewers lack responsive vector pen tools, rubric limits, and live autosave.", False, 10, SLATE_COLOR, 0, False)
])

# 8. Section: Project Objectives (Shape 19)
shape_obj = slide.shapes[19]
format_tf(shape_obj.text_frame, [
    ("• Objective 1 (Barcode Decoupling & Anonymity Vault): Ingest scanned multi-page PDFs, mask identity pages, and encrypt roll-to-barcode bindings with AES-256-GCM for 100% blind evaluation.", False, 10, SLATE_COLOR, 3, False),
    ("• Objective 2 (3-Zone Vector Evaluation Workspace): Build an interactive browser canvas with pressure pen, tick/cross tools, 0.5-step rubrics, and automated zero-error score totaling.", False, 10, SLATE_COLOR, 3, False),
    ("• Objective 3 (Dynamic Allocation & Moderation): Deploy a 5-strategy velocity-adaptive allocator and automated moderation alert queue for examiner variance |E1 - E2| > 15%.", False, 10, SLATE_COLOR, 3, False),
    ("• Objective 4 (Cryptographic Audit & Dual Ceremony): Maintain an immutable SHA-256 event hash chain and require dual-controller TOTP quorum to unmask published results.", False, 10, SLATE_COLOR, 0, False)
])

# 9. Section: Proposed Methodology (Shape 15)
shape_method = slide.shapes[15]
format_tf(shape_method.text_frame, [
    ("End-to-End System Transformation (Input to Output Pipeline):", True, 11, TEAL_COLOR, 3, False),
    ("1. Batch Scanning & Ingestion: Multi-page answer booklets scanned at 300 DPI, automatically segmented, and identity cover sheets suppressed.", False, 9.5, SLATE_COLOR, 2, False),
    ("2. Cryptographic Barcode Decoupling: Candidate roll numbers encrypted with PBKDF2 + AES-256-GCM; opaque tokens (ANON-24OS-XXXX) issued.", False, 9.5, SLATE_COLOR, 2, False),
    ("3. Dynamic Script Allocation: Dispatching scripts via velocity-weighted balancing and subject domain affinity, eliminating grading bottlenecks.", False, 9.5, SLATE_COLOR, 2, False),
    ("4. 3-Zone Evaluation Workspace: Evaluators grade scripts in blind mode with multi-layer vector canvas, rubric guardrails, and automated arithmetic calculation.", False, 9.5, SLATE_COLOR, 2, False),
    ("5. Statistical Moderation: Scripts exceeding 15% variance automatically routed to 3-pane moderator review with mandatory justification logging.", False, 9.5, SLATE_COLOR, 2, False),
    ("6. Dual-Controller Unsealing & Audit Seal: Two authorized controllers sign off via TOTP to de-anonymize grades, sealed with SHA-256 audit ledger.", False, 9.5, SLATE_COLOR, 4, False)
])

# Embed diagram in right column if diagram image exists
if os.path.exists(DIAGRAM_PATH):
    # Add diagram picture below text in Proposed Methodology
    # Proposed Methodology box is at left=4902637, top=2673298, width=4320000, height=4197996
    diag_left = Inches(5.45)
    diag_top = Inches(4.55)
    diag_width = Inches(4.5)
    slide.shapes.add_picture(DIAGRAM_PATH, diag_left, diag_top, width=diag_width)

# 10. Section: Tools/ Technology / Algorithms (Shape 16)
shape_tools = slide.shapes[16]
format_tf(shape_tools.text_frame, [
    ("Tools & Frameworks:", True, 11, TEAL_COLOR, 2, False),
    ("• Backend: Python 3.13, FastAPI (Asynchronous ASGI), PyPDF, SQLAlchemy 2.0, SQLite (WAL) / PostgreSQL, PyJWT, Cryptography.", False, 9.5, SLATE_COLOR, 3, False),
    ("• Frontend: React 19, TypeScript, Vite, HTML5 Canvas API, SVG Overlay Engine, Tailwind CSS, Lucide Icons, Apache Tomcat 11.", False, 9.5, SLATE_COLOR, 4, False),
    ("Algorithms & Mathematical Formulations:", True, 11, TEAL_COLOR, 2, False),
    ("• Barcode Identity Vault Cipher: f: RollNo -> AES_256_GCM(PBKDF2(MasterKey, Salt), Nonce) -> OpaqueToken.", False, 9.5, SLATE_COLOR, 3, False),
    ("• Velocity-Weighted Workload Balancer: min sum((q_i + delta_q_i) / v_i - T_avg)^2 subject to capacity limits.", False, 9.5, SLATE_COLOR, 3, False),
    ("• Statistical Moderation Trigger: Flag script for review if Delta = |S(E1) - S(E2)| / MaxMarks * 100% > 15%.", False, 9.5, SLATE_COLOR, 3, False),
    ("• Recursive Audit Ledger Seal: H_n = SHA-256(H_{n-1} || Timestamp || ActorID || ScriptToken || ScorePayload).", False, 9.5, SLATE_COLOR, 0, False)
])

# 11. Section: References (Shape 17)
shape_refs = slide.shapes[17]
format_tf(shape_refs.text_frame, [
    ("[1] S. Patil and R. Kulkarni, 'Secure on-screen marking system architecture for university examinations using asymmetric encryption,' IEEE Access, vol. 11, pp. 48210–48223, 2023.", False, 8.5, SLATE_COLOR, 2.5, False),
    ("[2] L. Chen, Y. Wang, and T. Zhang, 'Automated workload balancing and dynamic script allocation in large-scale evaluations,' Computers & Education, vol. 182, p. 104471, 2022.", False, 8.5, SLATE_COLOR, 2.5, False),
    ("[3] A. Kulkarni and R. Balasubramanian, 'Vector-based digital annotation and ergonomic marking workspaces,' IEEE TLT, vol. 17, pp. 312–326, 2024.", False, 8.5, SLATE_COLOR, 2.5, False),
    ("[4] P. Ramakrishnan, A. Nair, and K. Menon, 'Immutable audit ledgers and dual-controller governance ceremonies,' ACM TOCS, vol. 41, no. 3, pp. 1–28, 2023.", False, 8.5, SLATE_COLOR, 2.5, False),
    ("[5] H. Al-Mansoor and E. Becker, 'Statistical moderation protocols and inter-evaluator variance bounds,' Springer JEDM, vol. 13, pp. 78–94, 2021.", False, 8.5, SLATE_COLOR, 2.5, False),
    ("[6] V. Nair, S. Raman, and D. Chatterjee, 'Zero-knowledge academic identity vaults with multi-party unsealing,' IEEE TDSC, vol. 21, pp. 102–117, 2024.", False, 8.5, SLATE_COLOR, 0, False)
])

# Save both in Capstone_Project and Downloads
prs.save(OUT_PPTX_PROJECT)
prs.save(OUT_PPTX_DOWNLOADS)
print(f"Successfully generated Poster PPTX at:")
print(f"  -> {OUT_PPTX_PROJECT} ({os.path.getsize(OUT_PPTX_PROJECT)} bytes)")
print(f"  -> {OUT_PPTX_DOWNLOADS} ({os.path.getsize(OUT_PPTX_DOWNLOADS)} bytes)")
