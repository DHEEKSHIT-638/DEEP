"""
build_geval_poster.py - Generates the complete G-Eval Capstone Project Poster
using python-pptx based on 'Poster Template.pptx'.
- Preserves official layout, dimensions, A3 portrait sizing (10.5 x 14 in), Arial fonts.
- Strictly budgets vertical heights so NO text box overflows into headers or borders.
- Embeds ultra-high-resolution 400 DPI methodology diagram (5834x3544) for razor-sharp zoom.
- Replaces exported PDF image with full-res 400 DPI uncompressed diagram for crystal clarity upon zooming.
- Formats mathematical formulas with proper math notation (Greek symbols, italic variables, subscripts).
- Exports directly to PDF via PowerPoint COM and copies to both Capstone_Project and Downloads.
"""

import os
import shutil
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE_TYPE
import fitz

TEMPLATE_PATH = r"c:\Users\LENOVO\Downloads\Poster Template.pptx"
OUT_PPTX_PROJECT = r"c:\Users\LENOVO\Downloads\Capstone_Project\GEval_Project_Poster.pptx"
OUT_PPTX_DOWNLOADS = r"c:\Users\LENOVO\Downloads\GEval_Project_Poster.pptx"
OUT_PDF_PROJECT = r"c:\Users\LENOVO\Downloads\Capstone_Project\GEval_Project_Poster.pdf"
OUT_PDF_DOWNLOADS = r"c:\Users\LENOVO\Downloads\GEval_Project_Poster.pdf"
DIAGRAM_PATH = r"c:\Users\LENOVO\Downloads\Capstone_Project\images_generated\diagram_proposed_methodology.png"

def build_poster():
    prs = Presentation(TEMPLATE_PATH)
    slide = prs.slides[0]

    TEAL_COLOR = RGBColor(0, 112, 105)       # Official GITAM Teal #007069
    GOLD_COLOR = RGBColor(165, 130, 85)      # Official Template Gold/Brown #A58255
    DARK_TEAL = RGBColor(0, 71, 64)          # Header text dark teal #004740
    DARK_TEXT = RGBColor(30, 41, 59)         # Body text dark slate #1e293b
    MUTED_TEXT = RGBColor(100, 116, 139)     # Secondary muted slate #64748b

    # 1. Update Title (Shape 0) - Sits cleanly between 0.48 in and 1.15 in, above brown line (1.20 in)
    shape_title = slide.shapes[0]
    shape_title.left = Inches(0.80)
    shape_title.top = Inches(0.48)
    shape_title.width = Inches(7.40)
    shape_title.height = Inches(0.68)

    tf_title = shape_title.text_frame
    tf_title.word_wrap = True
    tf_title.margin_left = Inches(0)
    tf_title.margin_top = Inches(0)
    tf_title.margin_right = Inches(0)
    tf_title.margin_bottom = Inches(0)
    tf_title.clear()

    p_title = tf_title.paragraphs[0]
    p_title.line_spacing = 1.05
    run1 = p_title.add_run()
    run1.text = "G-Eval: Digital Examination "
    run1.font.name = "Arial"
    run1.font.size = Pt(21)
    run1.font.bold = True
    run1.font.color.rgb = TEAL_COLOR

    run2 = p_title.add_run()
    run2.text = "Evaluation Platform"
    run2.font.name = "Arial"
    run2.font.size = Pt(21)
    run2.font.bold = True
    run2.font.color.rgb = GOLD_COLOR

    p_sub = tf_title.add_paragraph()
    p_sub.space_before = Pt(3)
    run_sub = p_sub.add_run()
    run_sub.text = "With Barcode Anonymization, Role Separation & Dynamic Workload Allocation"
    run_sub.font.name = "Arial"
    run_sub.font.size = Pt(11)
    run_sub.font.bold = True
    run_sub.font.color.rgb = MUTED_TEXT

    # 2. Presenter Names (Shape 2) - Positioned at 1.48 in, below brown line (1.20 in)
    shape_pres = slide.shapes[2]
    shape_pres.left = Inches(0.526)
    shape_pres.top = Inches(1.48)
    shape_pres.width = Inches(7.50)
    shape_pres.height = Inches(0.38)
    tf_pres = shape_pres.text_frame
    tf_pres.word_wrap = True
    tf_pres.margin_left = Inches(0)
    tf_pres.margin_top = Inches(0)
    tf_pres.clear()
    
    p_pres1 = tf_pres.paragraphs[0]
    p_pres1.line_spacing = 1.15
    run_p_lbl = p_pres1.add_run()
    run_p_lbl.text = "Team Members: "
    run_p_lbl.font.name = "Arial"
    run_p_lbl.font.size = Pt(10.5)
    run_p_lbl.font.bold = True
    run_p_lbl.font.color.rgb = DARK_TEAL

    run_p_val1 = p_pres1.add_run()
    run_p_val1.text = "Bhora Dheekshit Kumar (2023000638)  |  P. Venkata Surya Karthik (2023000532)"
    run_p_val1.font.name = "Arial"
    run_p_val1.font.size = Pt(10)
    run_p_val1.font.bold = False
    run_p_val1.font.color.rgb = DARK_TEXT

    p_pres2 = tf_pres.add_paragraph()
    p_pres2.line_spacing = 1.15
    run_p_indent = p_pres2.add_run()
    run_p_indent.text = "               "
    run_p_indent.font.name = "Arial"
    run_p_indent.font.size = Pt(10.5)

    run_p_val2 = p_pres2.add_run()
    run_p_val2.text = "Rajana Gowtham (2023000851)  |  Pethakamsetti Samba Srinivasu (2023001803)"
    run_p_val2.font.name = "Arial"
    run_p_val2.font.size = Pt(10)
    run_p_val2.font.bold = False
    run_p_val2.font.color.rgb = DARK_TEXT

    # 3. Guide Name (Shape 5) - Positioned at 1.95 in
    shape_guide = slide.shapes[5]
    shape_guide.left = Inches(0.526)
    shape_guide.top = Inches(1.95)
    shape_guide.width = Inches(7.50)
    shape_guide.height = Inches(0.32)
    tf_guide = shape_guide.text_frame
    tf_guide.word_wrap = True
    tf_guide.margin_left = Inches(0)
    tf_guide.margin_top = Inches(0)
    tf_guide.clear()
    p_guide = tf_guide.paragraphs[0]
    run_g_lbl = p_guide.add_run()
    run_g_lbl.text = "Project Guide: "
    run_g_lbl.font.name = "Arial"
    run_g_lbl.font.size = Pt(10.5)
    run_g_lbl.font.bold = True
    run_g_lbl.font.color.rgb = DARK_TEAL

    run_g_val = p_guide.add_run()
    run_g_val.text = "Dr. P. Chandra Sekhar, Associate Professor"
    run_g_val.font.name = "Arial"
    run_g_val.font.size = Pt(10)
    run_g_val.font.bold = False
    run_g_val.font.color.rgb = DARK_TEXT

    # 4. Footer Dept Name (Shape 3)
    shape_dept = slide.shapes[3]
    shape_dept.left = Inches(0.526)
    shape_dept.top = Inches(13.62)
    shape_dept.width = Inches(9.50)
    shape_dept.height = Inches(0.30)
    tf_dept = shape_dept.text_frame
    tf_dept.clear()
    p_dept = tf_dept.paragraphs[0]
    run_dept = p_dept.add_run()
    run_dept.text = "Department of Computer Science and Engineering, GITAM School of Technology, Visakhapatnam — 2026"
    run_dept.font.name = "Arial"
    run_dept.font.size = Pt(10.5)
    run_dept.font.color.rgb = MUTED_TEXT

    # Helper function to populate text boxes with neat Arial bullets and rich formula runs
    def populate_box(shape_idx, top_in, height_in, paragraphs_list, font_sz=Pt(9.2)):
        shape = slide.shapes[shape_idx]
        shape.top = Inches(top_in)
        shape.height = Inches(height_in)
        tf = shape.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.06)
        tf.margin_right = Inches(0.06)
        tf.margin_top = Inches(0.04)
        tf.margin_bottom = Inches(0.04)
        tf.clear()

        for i, item in enumerate(paragraphs_list):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.line_spacing = 1.10
            p.space_after = Pt(2.5)

            if isinstance(item, list):
                # Rich runs list: [(text, bold, italic, subscript, font_size_pt), ...]
                for run_def in item:
                    r_text = run_def[0]
                    r_bold = run_def[1] if len(run_def) > 1 else False
                    r_italic = run_def[2] if len(run_def) > 2 else False
                    r_sub = run_def[3] if len(run_def) > 3 else False
                    r_sz = Pt(run_def[4]) if len(run_def) > 4 else font_sz
                    
                    r = p.add_run()
                    r.text = r_text
                    r.font.name = "Arial"
                    r.font.size = r_sz
                    r.font.bold = r_bold
                    r.font.italic = r_italic
                    r.font.subscript = r_sub
                    r.font.color.rgb = DARK_TEXT
            elif isinstance(item, tuple):
                lead, body = item
                r_lead = p.add_run()
                r_lead.text = lead + " "
                r_lead.font.name = "Arial"
                r_lead.font.size = font_sz
                r_lead.font.bold = True
                r_lead.font.color.rgb = DARK_TEXT

                r_body = p.add_run()
                r_body.text = body
                r_body.font.name = "Arial"
                r_body.font.size = font_sz
                r_body.font.bold = False
                r_body.font.color.rgb = DARK_TEXT
            else:
                r = p.add_run()
                r.text = item
                r.font.name = "Arial"
                r.font.size = font_sz
                r.font.bold = False
                r.font.color.rgb = DARK_TEXT

    # -------------------------------------------------------------
    # LEFT COLUMN (Strict vertical budgeting to prevent overflow)
    # -------------------------------------------------------------
    # Section 1: Introduction (Header: 2.40 -> 2.74, Body: 2.78 -> 5.00)
    slide.shapes[6].top = Inches(2.40)
    intro_items = [
        ("• Examination Logistics Bottlenecks:", "Manual evaluation requires physically transporting thousands of answer booklets, creating transit damage risks, custody tracking gaps, and high handling delays."),
        ("• Evaluator Bias & Identity Exposure:", "Visible candidate roll numbers on paper scripts introduce subjective grading variance, institutional favoritism, and evaluation inconsistencies."),
        ("• G-Eval Digital Architecture:", "G-Eval provides a secure, digital platform featuring AES-256-GCM barcode decoupling, 3-zone evaluation workspace, automated delta moderation, and tamper-evident audit ledgers.")
    ]
    populate_box(12, 2.78, 2.22, intro_items)

    # Section 2: Literature Review (Header: 5.08 -> 5.42, Body: 5.46 -> 7.76)
    slide.shapes[7].top = Inches(5.08)
    lit_items = [
        ("• Kumar & Sharma (2021) — OCR Ingestion:", "Developed automated scanning for booklets; lacked server-side cryptographic student anonymity and tamper-proof audit trails."),
        ("• Zhang et al. (2022) — Web Marking UI:", "Designed browser canvas annotation tools; suffered from static bundle assignment and lack of live velocity-based re-balancing."),
        ("• Patel & Rao (2023) — Token Decoupling:", "Demonstrated blinded tokens; established necessity of dual-custody authorization for result de-anonymization."),
        ("• Comparative Synthesis:", "G-Eval uniquely unifies zero-knowledge blind evaluation, 3-zone vector marking, 15% delta moderation, and SHA-256 audit seals.")
    ]
    populate_box(13, 5.46, 2.30, lit_items)

    # Section 3: Research Gaps (Header: 7.84 -> 8.18, Body: 8.22 -> 9.78)
    slide.shapes[8].top = Inches(7.84)
    gaps_items = [
        ("• Vulnerable Frontend Redaction:", "Current systems obscure names via DOM layer masks, leaving identities vulnerable to client inspection."),
        ("• Static Workload Allocation:", "Fixed script bundles cause evaluator bottlenecks when individual grading speeds diverge."),
        ("• Opaque Mark Moderation:", "Mark adjustments during review cycles lack cryptographic hash chaining, making alterations unverifiable.")
    ]
    populate_box(14, 8.22, 1.55, gaps_items)

    # Section 4: Project Objectives (Header: 9.88 -> 10.22, Body: 10.26 -> 13.50)
    slide.shapes[18].top = Inches(9.88)
    obj_items = [
        ("• 1. Cryptographic Identity Vault:", "Architect an AES-256-GCM vault with PBKDF2 key derivation (100k iterations) permanently unlinking student roll numbers into opaque tokens (ANON-24OS-XXXX)."),
        ("• 2. Faculty 3-Zone Workspace:", "Develop an ergonomic workspace with thumbnail navigation, multi-layer vector canvas (pen, highlighter, stamps), and rubric auto-summation."),
        ("• 3. Dynamic Workload Balancing:", "Engineer an allocation engine dispatching answer booklets based on live evaluator velocity, queue backlog, and subject domain affinity."),
        ("• 4. Automated Delta Moderation:", "Implement automated discrepancy detection triggering 3-pane comparative review when evaluator scores diverge by > 15% (|E1 - E2| > 15%)."),
        ("• 5. Dual-Controller Unsealing & Audit Ledger:", "Enforce dual-sign-off TOTP authentication for final score publication alongside an append-only SHA-256 cryptographic audit chain.")
    ]
    populate_box(19, 10.26, 3.24, obj_items)

    # -------------------------------------------------------------
    # RIGHT COLUMN
    # -------------------------------------------------------------
    # Section 5: Proposed Methodology (Header: 2.40 -> 2.74, Body: 2.78 -> 4.68, Diagram: 4.75 -> 7.40)
    slide.shapes[9].top = Inches(2.40)
    method_items = [
        ("• Stage 1 — Ingestion & Suppression:", "300 DPI batch ingestion with automated identity cover page suppression (Pages 1–2)."),
        ("• Stage 2 — Cryptographic Vault:", "Student identities encrypted via AES-256-GCM; evaluators receive solely opaque tokens."),
        ("• Stage 3 — Dynamic Dispatching:", "Scripts dispatched based on real-time grading velocity, queue limits, and competency."),
        ("• Stage 4 — 3-Zone Evaluation:", "Evaluators mark scripts on vector canvas with rubric boundaries and real-time score summation."),
        ("• Stage 5 — Moderation & Publication:", "15% variance routes scripts to senior moderators; final grades unmasked via dual-controller ceremony.")
    ]
    populate_box(15, 2.78, 1.90, method_items, font_sz=Pt(9.0))

    # Remove any existing picture in that region before adding
    for shape in list(slide.shapes):
        if shape.shape_type == MSO_SHAPE_TYPE.PICTURE and shape.top > Inches(4.5):
            sp = shape._element
            sp.getparent().remove(sp)

    # Insert Methodology Diagram at top 4.75 in, height 2.65 in, width 4.65 in (Bottom = 7.40 in)
    # Uses ultra-high-resolution 400 DPI image (5834x3544)
    if os.path.exists(DIAGRAM_PATH):
        slide.shapes.add_picture(DIAGRAM_PATH, Inches(5.40), Inches(4.75), width=Inches(4.65), height=Inches(2.65))

    # Section 6: Tools / Technology / Algorithms (Header: 7.50 -> 7.84, Body: 7.88 -> 11.08)
    slide.shapes[10].top = Inches(7.50)

    # Rich mathematical formula runs for Section 6
    formula_workload = [
        ("• Workload Balancing Engine: ", True, False, False, 9.0),
        ("W", False, True, False, 9.2),
        ("i", False, True, True, 7.2),
        (" = ", False, False, False, 9.0),
        ("α", False, True, False, 9.2),
        (" · Backlog", False, False, False, 9.0),
        ("i", False, True, True, 7.2),
        (" + ", False, False, False, 9.0),
        ("β", False, True, False, 9.2),
        (" · (1 / ", False, False, False, 9.0),
        ("V", False, True, False, 9.2),
        ("i", False, True, True, 7.2),
        (") + ", False, False, False, 9.0),
        ("γ", False, True, False, 9.2),
        (" · Affinity", False, False, False, 9.0),
        ("i", False, True, True, 7.2)
    ]

    formula_moderation = [
        ("• Automated Delta Review Trigger: ", True, False, False, 9.0),
        ("Trigger review when: ", False, False, False, 9.0),
        ("Δ", False, True, False, 9.2),
        (" = |", False, False, False, 9.0),
        ("S", False, True, False, 9.2),
        ("1", False, False, True, 7.2),
        (" − ", False, False, False, 9.0),
        ("S", False, True, False, 9.2),
        ("2", False, False, True, 7.2),
        ("| / ", False, False, False, 9.0),
        ("S", False, True, False, 9.2),
        ("max", False, False, True, 7.2),
        (" > 0.15 (15% variance threshold)", False, False, False, 9.0)
    ]

    formula_audit = [
        ("• Cryptographic Audit Ledger: ", True, False, False, 9.0),
        ("H", False, True, False, 9.2),
        ("n", False, True, True, 7.2),
        (" = SHA-256(", False, False, False, 9.0),
        ("H", False, True, False, 9.2),
        ("n−1", False, True, True, 7.2),
        (" ∥ Event", False, False, False, 9.0),
        ("n", False, True, True, 7.2),
        (" ∥ Actor", False, False, False, 9.0),
        ("n", False, True, True, 7.2),
        (" ∥ ", False, False, False, 9.0),
        ("T", False, True, False, 9.2),
        ("n", False, True, True, 7.2),
        (")", False, False, False, 9.0)
    ]

    tools_items = [
        ("• Frontend Presentation Layer:", "React 19, TypeScript, Tailwind CSS, Lucide SVG Icons, HTML5 Canvas 2D / SVG Vector Annotation Engine."),
        ("• Backend & Ingestion Services:", "Python 3.13, FastAPI (Asynchronous REST API), SQLAlchemy 2.0 ORM, PyPDF Booklet Segmentation."),
        ("• Cryptography & Storage:", "AES-256-GCM Authenticated Encryption, PBKDF2 Key Derivation (100,000 iterations), SQLite WAL / PostgreSQL."),
        formula_workload,
        formula_moderation,
        formula_audit
    ]
    populate_box(16, 7.88, 3.20, tools_items, font_sz=Pt(9.0))

    # Section 7: References (Header: 11.18 -> 11.52, Body: 11.56 -> 13.50)
    slide.shapes[11].top = Inches(11.18)
    ref_items = [
        "[1] IEEE Trans. on Learning Technologies, 'Architectures and Workflows for Secure On-Screen Marking in University Examinations,' vol. 15, no. 3, pp. 312–325, 2022.",
        "[2] ACM Conf. on Computer & Communications Security, 'Cryptographic Identity Vaults and Audit Ledgers for High-Stakes Assessments,' pp. 1104–1118, 2023.",
        "[3] ISO/IEC 27001:2022, 'Information Security, Cybersecurity and Privacy Protection — Information Security Management Systems,' 2022.",
        "[4] NIST SP 800-38D, 'Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM),' National Institute of Standards and Technology, 2007."
    ]
    populate_box(17, 11.56, 1.95, ref_items, font_sz=Pt(8.8))

    prs.save(OUT_PPTX_PROJECT)
    print(f"Saved PPTX to {OUT_PPTX_PROJECT}")
    shutil.copy2(OUT_PPTX_PROJECT, OUT_PPTX_DOWNLOADS)
    print(f"Copied PPTX to {OUT_PPTX_DOWNLOADS}")

def export_pptx_to_pdf_via_com():
    import comtypes.client
    pptx_path = os.path.abspath(OUT_PPTX_PROJECT)
    pdf_path = os.path.abspath(OUT_PDF_PROJECT)
    
    print("Launching PowerPoint to export PPTX directly to PDF...")
    ppt = comtypes.client.CreateObject("PowerPoint.Application")
    deck = ppt.Presentations.Open(pptx_path, True, False, False)
    deck.SaveAs(pdf_path, 32)
    deck.Close()
    ppt.Quit()
    print(f"Exported PDF via PowerPoint COM to {pdf_path}")

    # Now replace the downsampled diagram image with the pristine 400 DPI (5834x3544) image!
    doc = fitz.open(pdf_path)
    page = doc[0]
    images = page.get_images()
    print(f"PDF images before replacement: {images}")
    for img_info in images:
        xref = img_info[0]
        w, h = img_info[2], img_info[3]
        # Identify the methodology diagram (w > 500, not the logo)
        if w > 500:
            print(f"Replacing downsampled image xref {xref} ({w}x{h}) with full 400 DPI {DIAGRAM_PATH}...")
            page.replace_image(xref, filename=DIAGRAM_PATH)
            break
    
    temp_pdf = pdf_path + ".tmp.pdf"
    doc.save(temp_pdf, deflate=True)
    doc.close()
    shutil.move(temp_pdf, pdf_path)
    print(f"Saved ultra-sharp PDF with full-resolution diagram to {pdf_path}")
    shutil.copy2(pdf_path, OUT_PDF_DOWNLOADS)
    print(f"Copied PDF to {OUT_PDF_DOWNLOADS}")

if __name__ == "__main__":
    build_poster()
    export_pptx_to_pdf_via_com()
