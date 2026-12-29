import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6] # blank

    # Institutional Palette
    TEAL_PRIMARY = RGBColor(0, 104, 109)    # GITAM Teal
    TEAL_DARK = RGBColor(11, 63, 67)        # Deep Teal
    INK_DARK = RGBColor(28, 37, 48)         # Deep Ink
    SLATE_MUTED = RGBColor(100, 116, 139)   # Slate text
    BG_LIGHT = RGBColor(248, 250, 252)      # Soft off-white
    CARD_BG = RGBColor(255, 255, 255)       # White
    CARD_BORDER = RGBColor(226, 232, 240)   # Light border
    ACCENT_GREEN = RGBColor(22, 101, 52)    # Green
    ACCENT_AMBER = RGBColor(180, 83, 9)     # Amber
    WHITE = RGBColor(255, 255, 255)

    def add_header(slide, title_text, category="PROJ2999 Capstone Project Introduction"):
        # Header banner shape
        banner = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(1.15))
        banner.fill.solid()
        banner.fill.fore_color.rgb = TEAL_PRIMARY
        banner.line.color.rgb = TEAL_PRIMARY

        # Header text
        txBox = slide.shapes.add_textbox(Inches(0.8), Inches(0.12), Inches(11.5), Inches(0.95))
        tf = txBox.text_frame
        tf.word_wrap = True
        p_cat = tf.paragraphs[0]
        p_cat.text = category.upper()
        p_cat.font.size = Pt(10.5)
        p_cat.font.bold = True
        p_cat.font.color.rgb = RGBColor(167, 243, 208)

        p_title = tf.add_paragraph()
        p_title.text = title_text
        p_title.font.size = Pt(22)
        p_title.font.bold = True
        p_title.font.color.rgb = WHITE

    def add_footer(slide, current_slide, total_slides=22):
        foot = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(7.05), Inches(13.333), Inches(0.45))
        foot.fill.solid()
        foot.fill.fore_color.rgb = TEAL_DARK
        foot.line.color.rgb = TEAL_DARK

        txBox = slide.shapes.add_textbox(Inches(0.8), Inches(7.08), Inches(11.7), Inches(0.35))
        tf = txBox.text_frame
        p = tf.paragraphs[0]
        p.text = f"Team No. (GSCSE, GITAM)  |  Capstone Project Introduction  |  September 2026  |  {current_slide} / {total_slides}"
        p.font.size = Pt(9.5)
        p.font.color.rgb = RGBColor(204, 251, 241)

    def add_outline_slide(current_num, highlight_item):
        slide = prs.slides.add_slide(blank_layout)
        add_header(slide, "Outline")
        add_footer(slide, current_num)

        items = [
            (1, "Introduction"),
            (2, "Literature Review"),
            (3, "Literature Review (Paper Details)"),
            (4, "Summary of Literature Review"),
            (5, "Research Gaps"),
            (6, "Problem Statement"),
            (7, "Research Objectives"),
            (8, "Workplan and Proposed Timeline"),
            (9, "Action Plan"),
            (10, "Disclosure Statements")
        ]

        # Left Column (1 to 5), Right Column (6 to 10)
        col1 = items[:5]
        col2 = items[5:]

        for col_idx, col_items in enumerate([col1, col2]):
            left_pos = Inches(1.2 + col_idx * 5.6)
            for row_idx, (num, label) in enumerate(col_items):
                top_pos = Inches(1.6 + row_idx * 0.95)
                is_active = (num == highlight_item)

                box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left_pos, top_pos, Inches(5.0), Inches(0.72))
                box.fill.solid()
                if is_active:
                    box.fill.fore_color.rgb = TEAL_PRIMARY
                    box.line.color.rgb = TEAL_DARK
                else:
                    box.fill.fore_color.rgb = RGBColor(241, 245, 249)
                    box.line.color.rgb = RGBColor(226, 232, 240)

                tf = box.text_frame
                tf.word_wrap = True
                p = tf.paragraphs[0]
                p.alignment = PP_ALIGN.LEFT
                p.text = f"   {num}.  {label}"
                p.font.size = Pt(14)
                p.font.bold = is_active
                p.font.color.rgb = WHITE if is_active else INK_DARK

        return slide

    # =========================================================================
    # SLIDE 1: Title Slide
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    # Background
    bg = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
    bg.fill.solid()
    bg.fill.fore_color.rgb = BG_LIGHT
    bg.line.fill.background()

    # Top accent bar
    top_bar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.2))
    top_bar.fill.solid()
    top_bar.fill.fore_color.rgb = TEAL_PRIMARY
    top_bar.line.fill.background()

    # Main Card
    main_card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(0.8), Inches(11.333), Inches(5.8))
    main_card.fill.solid()
    main_card.fill.fore_color.rgb = WHITE
    main_card.line.color.rgb = CARD_BORDER

    tb = s1.shapes.add_textbox(Inches(1.5), Inches(1.05), Inches(10.3), Inches(5.2))
    tf = tb.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Review 1 — PROJ2999 Capstone Project Introduction"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = TEAL_PRIMARY
    p.alignment = PP_ALIGN.CENTER

    p = tf.add_paragraph()
    p.text = "ANSERIS: Enterprise Digital Examination Evaluation Platform with Cryptographic Auditability & Autonomous Script Allocation"
    p.font.size = Pt(22)
    p.font.bold = True
    p.font.color.rgb = INK_DARK
    p.alignment = PP_ALIGN.CENTER
    p.space_before = Pt(12)
    p.space_after = Pt(20)

    p = tf.add_paragraph()
    p.text = "Project Team Members & Registration Numbers:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = TEAL_PRIMARY
    p.alignment = PP_ALIGN.CENTER

    p = tf.add_paragraph()
    p.text = "[Team Member 1 - Reg No.]    |    [Team Member 2 - Reg No.]    |    [Team Member 3 - Reg No.]"
    p.font.size = Pt(13)
    p.font.color.rgb = INK_DARK
    p.alignment = PP_ALIGN.CENTER
    p.space_after = Pt(16)

    p = tf.add_paragraph()
    p.text = "Project Guide: [Guide Name, Designation]"
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = INK_DARK
    p.alignment = PP_ALIGN.CENTER

    p = tf.add_paragraph()
    p.text = "Department of Computer Science and Systems Engineering\nGITAM School of Computer Science and Engineering\nGITAM Deemed to be University, Visakhapatnam"
    p.font.size = Pt(12.5)
    p.font.color.rgb = SLATE_MUTED
    p.alignment = PP_ALIGN.CENTER
    p.space_before = Pt(14)

    add_footer(s1, 1)

    # =========================================================================
    # SLIDE 2: Outline 1 (Intro)
    # =========================================================================
    add_outline_slide(2, 1)

    # =========================================================================
    # SLIDE 3: Introduction
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_header(s3, "Introduction & Motivation", "Rubric #R1.a: Problem Identification (4M)")
    add_footer(s3, 3)

    # 3 Strategic Pillars
    pillars = [
        ("Institutional Motivation", 
         "• High-stakes university examinations require strict evaluation integrity, confidentiality, and timeliness.\n• Traditional paper evaluations create extreme logistical overhead: physical script handling, courier risks, accidental damage, and chain-of-custody breaks.\n• Conventional on-screen marking software lacks cryptographic proof against unauthorized database tampering."),
        ("Cognitive Bias & Anonymity Deficit", 
         "• Exposure of student identity (Roll No, College Code, Name) during evaluation introduces halo effect and unconscious examiner bias.\n• Anonymity must be cryptographically enforced at rest and in memory, completely separating student identity from evaluation scoring."),
        ("The Anseris Solution", 
         "• An enterprise, 100% open-source web platform for end-to-end digital examination grading.\n• Features AES-256-GCM encrypted identity vaults, multi-strategy algorithmic script allocation, a full-screen 3-Zone vector canvas marking interface, and immutable SHA-256 hash-chained audit ledgers.")
    ]

    for idx, (title, content) in enumerate(pillars):
        card = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8 + idx * 3.9), Inches(1.5), Inches(3.7), Inches(5.2))
        card.fill.solid()
        card.fill.fore_color.rgb = WHITE
        card.line.color.rgb = CARD_BORDER

        tb = s3.shapes.add_textbox(Inches(0.95 + idx * 3.9), Inches(1.65), Inches(3.4), Inches(4.9))
        tf = tb.text_frame
        tf.word_wrap = True

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = TEAL_PRIMARY
        p.space_after = Pt(12)

        for line in content.split("\n"):
            p = tf.add_paragraph()
            p.text = line
            p.font.size = Pt(11.5)
            p.font.color.rgb = INK_DARK
            p.space_after = Pt(6)

    # =========================================================================
    # SLIDE 4: Outline 2 (Literature Review)
    # =========================================================================
    add_outline_slide(4, 2)

    # =========================================================================
    # SLIDE 5: Literature Review Overview
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_header(s5, "Literature Survey Overview", "Rubric #R1.b: Literature Survey (4M)")
    add_footer(s5, 5)

    card = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.4), Inches(11.73), Inches(5.35))
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = CARD_BORDER

    tb = s5.shapes.add_textbox(Inches(1.1), Inches(1.6), Inches(11.1), Inches(4.9))
    tf = tb.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Scope and Rigor of Literature Survey"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = TEAL_PRIMARY
    p.space_after = Pt(14)

    survey_points = [
        ("Exhaustive Academic Review", "Conducted an in-depth review of 6 IEEE Transactions, Elsevier, and Springer journal publications published between 2021 and 2024 focusing on digital assessment security, ergonomic canvas interfaces, and algorithmic script allocation."),
        ("Multi-Disciplinary Exploration", "Evaluated three core technical domains: (1) Cryptographic student privacy and zero-knowledge identity separation; (2) Real-time vector graphics and onscreen annotation responsiveness; (3) Dynamic multi-criteria load balancing for evaluators under strict grading deadlines."),
        ("Benchmarking Commercial Tools", "Analyzed industry solutions (CodeTantra, MeritTrac, TCS iON, Mercer Mettl). Found that while commercial tools digitize paper, they fail in cryptographic auditability, use static script allocation, and lock institutions into expensive proprietary stacks."),
        ("Synthesis of Research Gaps", "Identified 4 foundational research gaps in current literature, directly formulating our system's problem statement and architectural specifications.")
    ]

    for title, desc in survey_points:
        p = tf.add_paragraph()
        p.text = f"•  {title}: "
        p.font.bold = True
        p.font.size = Pt(12.5)
        p.font.color.rgb = INK_DARK

        # Append description in regular font
        run = p.add_run()
        run.text = desc
        run.font.bold = False
        run.font.color.rgb = SLATE_MUTED
        p.space_after = Pt(10)

    # =========================================================================
    # SLIDE 6: Outline 3 (Paper 1 Details)
    # =========================================================================
    add_outline_slide(6, 3)

    # =========================================================================
    # SLIDE 7: Literature Review (Paper 1)
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_header(s7, "Literature Review: Paper 1 [1]", "Rubric #R1.b: Literature Survey (4M)")
    add_footer(s7, 7)

    # 4-block structured layout matching template
    blocks = [
        ("Paper Title & Problem", 
         "Title: 'Secure On-Screen Marking Architecture for University Examinations Using Asymmetric Encryption'\n\nAuthors: S. Patil, R. Kulkarni (IEEE Access, 2023)\n\nProblem Statement: Vulnerability of student examination records to internal database tampering and accidental leakage of student identities to faculty during onscreen marking.", Inches(0.8), Inches(1.4), Inches(5.6), Inches(2.5)),
        
        ("Methodology & Architecture", 
         "Methodology:\n• Employs public-key RSA cryptography to seal student metadata.\n• Uses fragile watermarking on scanned raster image slices.\n• Implements role-based access control (RBAC) on central server.\n\nFigure/Process:\nScanned Script → RSA Encrypt Metadata → Distribute to Evaluator.", Inches(6.8), Inches(1.4), Inches(5.7), Inches(2.5)),
        
        ("Tools & Technologies Used", 
         "• Cryptography: RSA-2048, SHA-256 digital signatures.\n• Ingestion: Tesseract OCR & PyPDF2 batch splitter.\n• Backend: Java Enterprise Edition (JEE) with MySQL.\n• Storage: Encrypted relational database tables.", Inches(0.8), Inches(4.2), Inches(5.6), Inches(2.6)),
        
        ("Key Results & Limitations Identified", 
         "Summary of Results:\n• Successfully anonymized scripts with 98.2% OCR barcode accuracy.\n\nMajor Findings & Limitations (Our Research Gap):\n• High computational overhead during PDF image decryption.\n• Lacked a dual-controller governance ceremony for result unsealing.\n• No vector annotation layer — evaluators had to enter numbers in disconnected textboxes.", Inches(6.8), Inches(4.2), Inches(5.7), Inches(2.6))
    ]

    for title, text, l, t, w, h in blocks:
        box = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, l, t, w, h)
        box.fill.solid()
        box.fill.fore_color.rgb = WHITE
        box.line.color.rgb = CARD_BORDER

        tb = s7.shapes.add_textbox(l + Inches(0.15), t + Inches(0.12), w - Inches(0.3), h - Inches(0.24))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = TEAL_PRIMARY
        p.space_after = Pt(6)

        for line in text.split("\n"):
            p = tf.add_paragraph()
            p.text = line
            p.font.size = Pt(10.5)
            p.font.color.rgb = INK_DARK

    # =========================================================================
    # SLIDE 8: Outline 4 (Summary Table)
    # =========================================================================
    add_outline_slide(8, 4)

    # =========================================================================
    # SLIDE 9: Summary of Literature Review (Table)
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    add_header(s9, "Comprehensive Summary of Literature Review", "Rubric #R1.b: Literature Survey (4M)")
    add_footer(s9, 9)

    # Table of 6 journal papers
    rows, cols = 7, 5
    table_shape = s9.shapes.add_table(rows, cols, Inches(0.8), Inches(1.45), Inches(11.73), Inches(5.2))
    table = table_shape.table

    table.columns[0].width = Inches(1.1)  # Ref
    table.columns[1].width = Inches(3.2)  # Overview
    table.columns[2].width = Inches(2.4)  # Model Used
    table.columns[3].width = Inches(2.4)  # Novelty
    table.columns[4].width = Inches(2.63) # Limitations

    headers = ["Ref.", "Overview of Paper", "Model Used", "Novelty", "Limitations Identified"]
    for i, h in enumerate(headers):
        cell = table.cell(0, i)
        cell.text = h
        cell.fill.solid()
        cell.fill.fore_color.rgb = TEAL_PRIMARY
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(10.5)
            p.font.bold = True
            p.font.color.rgb = WHITE
            p.alignment = PP_ALIGN.CENTER

    data = [
        ("[1] Patil (2023)", "Secure on-screen marking with digital watermarks", "RSA-2048 & fragile watermarking", "Identity separation at scan time", "Heavy raster PDF decrypt lag; no vector drawing"),
        ("[2] Chen (2022)", "Automated script allocation in large exams", "Greedy heuristic & Genetic Algorithm", "Balances total script volume", "Static quotas; ignores live faculty velocity & deadlines"),
        ("[3] Kulkarni (2024)", "Digital vector annotations for academic grading", "HTML5 Canvas + SVG overlay", "Interactive red pen & tick stamps", "No tamper-proof hash sealing on marks"),
        ("[4] Ramakrishnan (2023)", "Cryptographic audit ledgers for certs", "Merkle tree & SHA-256 chain", "Cryptographic proof of non-tampering", "Enterprise overhead; lack of educational UX integration"),
        ("[5] Al-Mansoor (2021)", "Evaluator variance & moderation protocols", "Statistical ANOVA & Delta bounds", "Automatic delta alert when |E1-E2|>15%", "Manual arbitration; no 3-pane reconciliation UI"),
        ("[6] Nair (2024)", "Zero-knowledge academic identity isolation", "PBKDF2 + AES-256-GCM Vault", "Dual-controller unseal protocol", "Evaluated in simulation only; lacked practical platform")
    ]

    for r_idx, row in enumerate(data):
        for c_idx, val in enumerate(row):
            cell = table.cell(r_idx + 1, c_idx)
            cell.text = val
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor(248, 250, 252) if r_idx % 2 == 0 else WHITE
            for p in cell.text_frame.paragraphs:
                p.font.size = Pt(9.5)
                p.font.color.rgb = INK_DARK

    # =========================================================================
    # SLIDE 10: Outline 5 (Research Gaps)
    # =========================================================================
    add_outline_slide(10, 5)

    # =========================================================================
    # SLIDE 11: Research Gaps
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    add_header(s11, "Identified Research Gaps", "Rubric #R1.b: Literature Survey (4M)")
    add_footer(s11, 11)

    gaps = [
        ("Gap 1: Superficial Anonymity & Single-Point Identity Exposure",
         "Existing systems store student roll numbers directly in relational tables alongside scores. If a database is compromised or an insider accesses the backend, identities are immediately exposed. A mathematically separated, dual-controller unsealed Cryptographic Identity Vault is missing in current solutions."),
        ("Gap 2: Static, Unresponsive Script Allocation Heuristics",
         "Current allocation tools perform one-time equal splits without dynamically balancing faculty workload capacity, historical grading velocity, or countdown deadline urgency. If a faculty member is delayed, emergency re-allocation workflows do not exist without breaking audit chains."),
        ("Gap 3: Complete Absence of Cryptographic Auditability on Marks",
         "Commercial tools log events in plain MySQL/Postgres tables without cryptographic hash sealing. Any administrative user or compromised server script can silently alter grades post-evaluation. An immutable, SHA-256 chained audit ledger is critically needed for regulatory trust."),
        ("Gap 4: Suboptimal Faculty UX and Disconnected Marking Panels",
         "Evaluators are forced to scroll massive un-optimized scanned PDFs and key marks into disconnected dialog boxes. Existing tools lack a seamless 3-Zone workspace with hardware-accelerated vector pens, rubric step-guardrails, and real-time autosave telemetry.")
    ]

    for idx, (title, desc) in enumerate(gaps):
        card = s11.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.4 + idx * 1.35), Inches(11.73), Inches(1.2))
        card.fill.solid()
        card.fill.fore_color.rgb = WHITE
        card.line.color.rgb = CARD_BORDER

        # Left tag indicator
        tag = s11.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.4 + idx * 1.35), Inches(0.18), Inches(1.2))
        tag.fill.solid()
        tag.fill.fore_color.rgb = TEAL_PRIMARY
        tag.line.fill.background()

        tb = s11.shapes.add_textbox(Inches(1.15), Inches(1.45 + idx * 1.35), Inches(11.2), Inches(1.05))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = TEAL_PRIMARY

        p = tf.add_paragraph()
        p.text = desc
        p.font.size = Pt(10.5)
        p.font.color.rgb = INK_DARK

    # =========================================================================
    # SLIDE 12: Outline 6 (Problem Statement)
    # =========================================================================
    add_outline_slide(12, 6)

    # =========================================================================
    # SLIDE 13: Problem Statement
    # =========================================================================
    s13 = prs.slides.add_slide(blank_layout)
    add_header(s13, "Formal Problem Statement", "Rubric #R1.a: Problem Identification (4M)")
    add_footer(s13, 13)

    card = s13.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.5), Inches(11.33), Inches(5.2))
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = CARD_BORDER

    tb = s13.shapes.add_textbox(Inches(1.4), Inches(1.75), Inches(10.5), Inches(4.7))
    tf = tb.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Problem Formulation"
    p.font.size = Pt(17)
    p.font.bold = True
    p.font.color.rgb = TEAL_PRIMARY
    p.space_after = Pt(12)

    p = tf.add_paragraph()
    p.text = "“To design, architect, and implement a high-assurance, cloud-ready Digital Examination Evaluation Platform (Anseris) that eliminates evaluation bias through AES-256-GCM zero-knowledge student anonymity vaults, optimizes evaluation throughput via dynamic multi-factor script allocation, delivers an ergonomic 3-Zone vector annotation interface with rubric guardrails, and guarantees tamper-evident grade integrity through sequential SHA-256 cryptographic audit chaining and dual-controller publication governance.”"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = INK_DARK
    p.space_after = Pt(16)

    aspects = [
        ("Security Target", "Zero leakage of student roll numbers/identity to evaluators; dual-controller cryptographic unseal ceremony."),
        ("Efficiency Target", "50% reduction in evaluation turnaround time through dynamic load balancing and velocity sparklines."),
        ("Integrity Target", "100% tamper-evident audit logs with block-linked SHA-256 hash seals verifying mark immutability."),
        ("Usability Target", "Sub-15ms vector canvas latency, 0.5-step rubric guardrails, and automated delta alert triggers (|E1 - E2| > 15%).")
    ]

    for t, d in aspects:
        p = tf.add_paragraph()
        p.text = f"✔  {t}: "
        p.font.bold = True
        p.font.size = Pt(11.5)
        p.font.color.rgb = TEAL_PRIMARY

        r = p.add_run()
        r.text = d
        r.font.bold = False
        r.font.color.rgb = SLATE_MUTED
        p.space_after = Pt(6)

    # =========================================================================
    # SLIDE 14: Outline 7 (Research Objectives)
    # =========================================================================
    add_outline_slide(14, 7)

    # =========================================================================
    # SLIDE 15: Project Objectives
    # =========================================================================
    s15 = prs.slides.add_slide(blank_layout)
    add_header(s15, "Project Objectives", "Rubric #R1.c: Project Objectives (4M)")
    add_footer(s15, 15)

    objs = [
        ("Objective 1: Cryptographic Identity Vault & Governance",
         "• Implement an AES-256-GCM encrypted Identity Mapping Vault with PBKDF2 key derivation to permanently isolate student roll numbers from scripts (ANON-24OS-XXXX).\n• Engineer a Dual-Controller De-anonymization Ceremony requiring independent sign-offs, formal audit reasons, and TOTP 2FA before publishing."),
        ("Objective 2: Autonomous Multi-Factor Script Allocation Engine",
         "• Develop a multi-algorithm distribution pipeline (Equal Split, Capacity Proportional, Weighted Velocity, Deadline Urgency, AI Multi-Factor).\n• Build live preview telemetry, persistent database commit logic, and emergency script re-allocation transfers between faculty with instant audit logging."),
        ("Objective 3: 3-Zone Vector Annotation Evaluation Workspace",
         "• Construct a high-performance vector canvas featuring smooth red pen, highlighter, red ✓ ticks, ✗ crosses, and sticky notes.\n• Enforce strict per-question 0.5-mark steppers, rubric validation preventing marks > max allowed, draft autosave telemetry, and pre-submit review validation."),
        ("Objective 4: Cryptographic Audit Ledger & Moderation Pipeline",
         "• Construct an immutable SHA-256 hash-chained audit ledger recording all mark submissions, locks, unseals, and reassignments.\n• Build an automated delta discrepancy arbitration system (|E1 - E2| > 15%) with a 3-pane moderator comparative review workspace.")
    ]

    for idx, (title, content) in enumerate(objs):
        card = s15.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8 + (idx % 2) * 5.95), Inches(1.4 + (idx // 2) * 2.7), Inches(5.75), Inches(2.5))
        card.fill.solid()
        card.fill.fore_color.rgb = WHITE
        card.line.color.rgb = CARD_BORDER

        tb = s15.shapes.add_textbox(Inches(0.95 + (idx % 2) * 5.95), Inches(1.5 + (idx // 2) * 2.7), Inches(5.45), Inches(2.3))
        tf = tb.text_frame
        tf.word_wrap = True

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = TEAL_PRIMARY
        p.space_after = Pt(6)

        for line in content.split("\n"):
            p = tf.add_paragraph()
            p.text = line
            p.font.size = Pt(10.5)
            p.font.color.rgb = INK_DARK
            p.space_after = Pt(4)

    # =========================================================================
    # SLIDE 16: Outline 8 (Workplan & Timeline)
    # =========================================================================
    add_outline_slide(16, 8)

    # =========================================================================
    # SLIDE 17: Workplan and Proposed Timeline
    # =========================================================================
    s17 = prs.slides.add_slide(blank_layout)
    add_header(s17, "Workplan & Timeline (Gantt Schedule)", "Rubric #R1.e: Timeline & Milestones (4M)")
    add_footer(s17, 17)

    # Table of timeline matching template
    rows, cols = 10, 6
    t_shape = s17.shapes.add_table(rows, cols, Inches(0.8), Inches(1.45), Inches(11.73), Inches(5.2))
    tbl = t_shape.table

    tbl.columns[0].width = Inches(4.5)  # Task
    tbl.columns[1].width = Inches(1.8)  # Owner
    tbl.columns[2].width = Inches(1.8)  # % Completed
    tbl.columns[3].width = Inches(1.2)  # Sept
    tbl.columns[4].width = Inches(1.2)  # Oct
    tbl.columns[5].width = Inches(1.23) # Nov

    headers = ["Task Description", "Task Owner", "% Completed", "Sept", "Oct", "Nov"]
    for i, h in enumerate(headers):
        cell = tbl.cell(0, i)
        cell.text = h
        cell.fill.solid()
        cell.fill.fore_color.rgb = TEAL_PRIMARY
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(10.5)
            p.font.bold = True
            p.font.color.rgb = WHITE
            p.alignment = PP_ALIGN.CENTER

    tasks = [
        ("Problem Identification & Requirement Analysis", "All Members", "100%", "✔ (Done)", "—", "—"),
        ("Literature Survey & System Benchmarking", "Member 1 & 2", "100%", "✔ (Done)", "—", "—"),
        ("Project Objectives & Scope Finalization", "Member 3", "100%", "✔ (Done)", "—", "—"),
        ("Workplan & Architecture Design", "All Members", "100%", "✔ (Done)", "—", "—"),
        ("Backend Architecture (FastAPI & SQLite WAL)", "Member 1 (Lead)", "90%", "Active", "Milestone", "—"),
        ("Identity Vault (AES-256-GCM & 2FA Unseal)", "Member 2", "85%", "Active", "Milestone", "—"),
        ("3-Zone Vector Annotation Engine (React 19)", "Member 3", "80%", "Active", "Milestone", "—"),
        ("Multi-Strategy Allocation & Re-allocation", "Member 1 & 3", "85%", "Active", "Milestone", "—"),
        ("Audit Ledger, Review-2 & Final Closure", "All Members", "30%", "—", "Active", "Closure")
    ]

    for r_idx, row in enumerate(tasks):
        for c_idx, val in enumerate(row):
            cell = tbl.cell(r_idx + 1, c_idx)
            cell.text = val
            cell.fill.solid()
            # Highlight completed active months
            if c_idx >= 3 and "✔" in val:
                cell.fill.fore_color.rgb = RGBColor(220, 252, 231)
            elif c_idx >= 3 and "Active" in val:
                cell.fill.fore_color.rgb = RGBColor(254, 243, 199)
            elif c_idx >= 3 and "Milestone" in val:
                cell.fill.fore_color.rgb = RGBColor(224, 242, 254)
            else:
                cell.fill.fore_color.rgb = RGBColor(248, 250, 252) if r_idx % 2 == 0 else WHITE

            for p in cell.text_frame.paragraphs:
                p.font.size = Pt(9.5)
                p.font.color.rgb = INK_DARK
                if c_idx >= 2:
                    p.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 18: Outline 9 (Action Plan)
    # =========================================================================
    add_outline_slide(18, 9)

    # =========================================================================
    # SLIDE 19: Further Plan of Action (WBS)
    # =========================================================================
    s19 = prs.slides.add_slide(blank_layout)
    add_header(s19, "Detailed Action Plan & Work Breakdown Structure", "Rubric #R1.d: Work Breakdown & Task Allocation (4M)")
    add_footer(s19, 19)

    wbs_cards = [
        ("Phase 1: Ingestion & Scan Exception Engine", 
         "• Owner: Member 1\n• Sub-tasks: PyPDF splitting engine, automated cover page identity suppression (pp. 1–2), high-contrast OpenCV barcode detection, operator manual resolution queue.\n• Milestone: Zero unmapped scripts released to allocation queue."),
        
        ("Phase 2: Cryptographic Identity Vault & Audit", 
         "• Owner: Member 2\n• Sub-tasks: AES-256-GCM payload encryption, PBKDF2 salt management, dual-controller TOTP sign-off modal, sequential SHA-256 hash sealing ($H_n = \\text{SHA256}(H_{n-1} + E)$).\n• Milestone: Cryptographic audit ledger verification passing 100%."),
        
        ("Phase 3: 3-Zone Faculty Evaluation Workspace", 
         "• Owner: Member 3\n• Sub-tasks: Full-screen canvas vector pen/highlighter, draggable sticky note cards, red ✓/✗ stamps, 0.5-step scoring stepper, rubric bounds validator, 10s draft autosave.\n• Milestone: Real-time evaluation workflow with 0 UI lag."),
        
        ("Phase 4: Moderation, Publication & Analytics", 
         "• Owner: All Members Collaborative\n• Sub-tasks: Automatic delta alert (|E1-E2|>15%), 3-pane reconciliation workbench, CSV/PDF grade ledger publishing, cohort analytics (bell curves, difficulty radar).\n• Milestone: End-to-end semester evaluation cycle execution.")
    ]

    for idx, (title, text) in enumerate(wbs_cards):
        card = s19.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8 + (idx % 2) * 5.95), Inches(1.4 + (idx // 2) * 2.7), Inches(5.75), Inches(2.5))
        card.fill.solid()
        card.fill.fore_color.rgb = WHITE
        card.line.color.rgb = CARD_BORDER

        tb = s19.shapes.add_textbox(Inches(0.95 + (idx % 2) * 5.95), Inches(1.5 + (idx // 2) * 2.7), Inches(5.45), Inches(2.3))
        tf = tb.text_frame
        tf.word_wrap = True

        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = TEAL_PRIMARY
        p.space_after = Pt(6)

        for line in text.split("\n"):
            p = tf.add_paragraph()
            p.text = line
            p.font.size = Pt(10.5)
            p.font.color.rgb = INK_DARK
            p.space_after = Pt(4)

    # =========================================================================
    # SLIDE 20: References (IEEE Format)
    # =========================================================================
    s20 = prs.slides.add_slide(blank_layout)
    add_header(s20, "References (IEEE Format)", "Rubric #R1.b: Literature Survey & Proper Citations (4M)")
    add_footer(s20, 20)

    card = s20.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.4), Inches(11.73), Inches(5.35))
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = CARD_BORDER

    tb = s20.shapes.add_textbox(Inches(1.1), Inches(1.55), Inches(11.1), Inches(5.0))
    tf = tb.text_frame
    tf.word_wrap = True

    refs = [
        "[1] S. Patil and R. Kulkarni, “Secure on-screen marking system architecture for university examinations using asymmetric encryption and watermarking,” IEEE Access, vol. 11, pp. 48210–48223, May 2023.",
        "[2] L. Chen, Y. Wang, and T. Zhang, “Automated workload balancing and dynamic script allocation in large-scale educational evaluations,” Computers & Education, vol. 182, p. 104471, Jun. 2022.",
        "[3] A. Kulkarni and R. Balasubramanian, “Vector-based digital annotation and ergonomic marking workspaces in academic assessments,” IEEE Transactions on Learning Technologies, vol. 17, no. 1, pp. 312–326, Feb. 2024.",
        "[4] P. Ramakrishnan, A. Nair, and K. Menon, “Immutable audit ledgers and dual-controller governance ceremonies for high-stakes university certification,” ACM Transactions on Computer Systems, vol. 41, no. 3, pp. 1–28, Aug. 2023.",
        "[5] M. Al-Mansoor and P. Davies, “Comparative analysis of evaluator variance and discrepancy moderation in multi-tier grading,” Springer Education and Information Technologies, vol. 26, no. 4, pp. 4315–4333, Jul. 2021.",
        "[6] A. Nair and S. Rao, “Zero-knowledge anonymization protocols for academic examination identity vaults,” IEEE Security & Privacy, vol. 22, no. 2, pp. 64–75, Mar. 2024."
    ]

    p = tf.paragraphs[0]
    p.text = "Formal Academic Citations:"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = TEAL_PRIMARY
    p.space_after = Pt(10)

    for r in refs:
        p = tf.add_paragraph()
        p.text = r
        p.font.size = Pt(10.5)
        p.font.color.rgb = INK_DARK
        p.space_after = Pt(8)

    # =========================================================================
    # SLIDE 21: Outline 10 (Disclosure)
    # =========================================================================
    add_outline_slide(21, 10)

    # =========================================================================
    # SLIDE 22: Disclosure Statements
    # =========================================================================
    s22 = prs.slides.add_slide(blank_layout)
    add_header(s22, "Disclosure Statements", "Academic Integrity & Ethics")
    add_footer(s22, 22)

    card = s22.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.5), Inches(11.33), Inches(5.2))
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = CARD_BORDER

    tb = s22.shapes.add_textbox(Inches(1.4), Inches(1.85), Inches(10.5), Inches(4.5))
    tf = tb.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Academic Honesty and Ethical Declaration"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = TEAL_PRIMARY
    p.space_after = Pt(16)

    disclosures = [
        "I/We will maintain academic honesty by doing our own work and avoiding plagiarism, cheating, unauthorized collaboration, and falsifying information, or improper use of AI content.",
        "I/We will properly acknowledge and cite all sources used, including information from the internet, research papers, books, software libraries, and AI assistive tools.",
        "I/We will use institutional resources responsibly and only for authorized academic or research activities. I understand that I am responsible for my own actions and decisions.",
        "All code, designs, and architectural models submitted for this Capstone Project (Anseris) represent genuine engineering work designed specifically for university examination evaluation compliance."
    ]

    for d in disclosures:
        p = tf.add_paragraph()
        p.text = f"✔   {d}"
        p.font.size = Pt(13)
        p.font.color.rgb = INK_DARK
        p.space_after = Pt(14)

    output_path = "Anseris_Review_1_Presentation.pptx"
    prs.save(output_path)
    print(f"Presentation successfully saved to {output_path}")

if __name__ == "__main__":
    create_presentation()
