"""
Generates an authentic multi-booklet university examination batch PDF for live testing
and demonstration of the Anseris Document Ingestion Pipeline.

Contains 4 complete student answer booklets (24 pages total, 6 pages each):
- Pages 1-2: Front cover with student identity, barcode, exam details, signatures
- Pages 3-6: Student handwritten-styled answers to Operating Systems (24CS501)
"""

import os
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.pdfgen import canvas
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.graphics.shapes import Drawing, Rect, String, Line

SAMPLE_DIR = Path(__file__).resolve().parent / "storage" / "sample_batches"
SAMPLE_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_PDF = SAMPLE_DIR / "BATCH_2025_OS_24CS501_EXAM_SCAN.pdf"

BOOKLETS = [
    {
        "roll": "CS22B1042",
        "name": "Rahul Chandrasekaran",
        "barcode": "BC-24CS501-8510",
        "seat": "LT-2 / Row 4 / Seat 12",
        "ans_q1": "CPU Scheduling: Preemptive scheduling interrupts a currently running process when a higher-priority process arrives (e.g. SRTF, Round Robin). Non-preemptive scheduling allows the process to run until it terminates or yields (e.g. FCFS).",
        "ans_q2": "Deadlock Conditions: 1. Mutual Exclusion (non-shareable resources), 2. Hold and Wait, 3. No Preemption, 4. Circular Wait. Banker's algorithm prevents deadlock by ensuring system stays in a safe state.",
        "ans_q3": "Paging vs Segmentation: Paging divides memory into fixed-size frames and virtual address space into pages, avoiding external fragmentation. Segmentation divides memory into logical units (code, stack, heap).",
        "ans_q4": "Semaphore implementation: wait(S) decrements S; signal(S) increments S. Used in Producer-Consumer problem with mutex, empty, and full semaphores."
    },
    {
        "roll": "CS22B1043",
        "name": "Anjali Deshmukh",
        "barcode": "BC-24CS501-8511",
        "seat": "LT-2 / Row 4 / Seat 13",
        "ans_q1": "Scheduling algorithms aim to minimize turnaround time, response time, and waiting time while maximizing CPU utilization and throughput.",
        "ans_q2": "Resource Allocation Graph (RAG): If graph contains no cycles, no deadlock exists. If single instance per resource and cycle exists, deadlock is guaranteed.",
        "ans_q3": "Demand Paging: Pages are loaded into memory only when demanded during execution. Page faults trigger OS trap to fetch page from backing store.",
        "ans_q4": "Critical Section Problem requires three conditions: Mutual Exclusion, Progress, and Bounded Waiting."
    },
    {
        "roll": "CS22B1044",
        "name": "Vishnu Prakash",
        "barcode": "BC-24CS501-8512",
        "seat": "LT-2 / Row 4 / Seat 14",
        "ans_q1": "Round Robin uses a time quantum q. If q is very large, RR behaves like FCFS. If q is very small, context switch overhead degrades performance.",
        "ans_q2": "Banker's Algorithm maintains Available vector, Max matrix, Allocation matrix, and Need matrix where Need[i][j] = Max[i][j] - Allocation[i][j].",
        "ans_q3": "Belady's Anomaly occurs in FIFO page replacement where increasing the number of page frames results in more page faults.",
        "ans_q4": "Inodes in Unix: Contains file metadata, size, permissions, direct block pointers (12), single indirect, double indirect, and triple indirect pointers."
    },
    {
        "roll": "CS22B1045",
        "name": "Sneha Nagarajan",
        "barcode": "BC-24CS501-8513",
        "seat": "LT-2 / Row 4 / Seat 15",
        "ans_q1": "Multi-level Feedback Queue allows processes to move between priority queues based on CPU burst behavior.",
        "ans_q2": "Dining Philosophers Problem illustrates synchronization deadlock and starvation using chopsticks as shared resources.",
        "ans_q3": "Translation Lookaside Buffer (TLB) is an associative hardware cache that speeds up virtual-to-physical address translation.",
        "ans_q4": "Disk Scheduling: SCAN (Elevator algorithm) services requests in one direction until reaching the end, then reverses direction."
    }
]

def draw_fake_barcode(c, x, y, width, height, code_text):
    c.saveState()
    # Background
    c.setFillColor(colors.whitesmoke)
    c.rect(x - 6, y - 6, width + 12, height + 24, fill=1, stroke=1)
    # Bars
    c.setFillColor(colors.black)
    import hashlib
    h = hashlib.md5(code_text.encode()).hexdigest()
    bar_x = x
    for ch in h[:28]:
        val = int(ch, 16)
        w = 1.5 if val % 2 == 0 else 3.2
        if val % 3 != 0:
            c.rect(bar_x, y + 10, w, height - 10, fill=1, stroke=0)
        bar_x += w + 2.0
    c.setFont("Helvetica-Bold", 9)
    c.drawCentredString(x + width / 2, y, f"*{code_text}*")
    c.restoreState()

def generate_pdf():
    c = canvas.Canvas(str(OUTPUT_PDF), pagesize=letter)
    width, height = letter

    for b_idx, booklet in enumerate(BOOKLETS, 1):
        # ---------------- PAGE 1: Identity Cover Page ----------------
        c.setFont("Helvetica-Bold", 16)
        c.drawCentredString(width / 2, height - 50, "UNIVERSITY OF ENGINEERING & TECHNOLOGY")
        c.setFont("Helvetica", 11)
        c.drawCentredString(width / 2, height - 68, "OFFICE OF THE CONTROLLER OF EXAMINATIONS · END SEMESTER NOV 2025")
        
        c.setStrokeColor(colors.black)
        c.setLineWidth(1.5)
        c.line(50, height - 78, width - 50, height - 78)

        # Barcode on Cover Page
        draw_fake_barcode(c, width - 260, height - 150, 200, 45, booklet["barcode"])

        c.setFont("Helvetica-Bold", 12)
        c.drawString(60, height - 110, "OFFICIAL CANDIDATE ANSWER BOOKLET")
        c.setFont("Helvetica", 10)
        c.drawString(60, height - 130, "Subject: 24CS501 · Operating Systems (Regular)")
        c.drawString(60, height - 146, "Term: Odd Semester · AY 2025–26 | Session: FN (09:30–12:30)")

        # Identity Box (Will be masked / suppressed by Anseris pipeline)
        c.setFillColor(colors.HexColor("#FEF3C7"))
        c.rect(50, height - 290, width - 100, 120, fill=1, stroke=1)
        c.setFillColor(colors.HexColor("#92400E"))
        c.setFont("Helvetica-Bold", 11)
        c.drawString(65, height - 185, "[CONFIDENTIAL IDENTITY ZONE — TO BE MASKED IN EVALUATION WORKSPACE]")
        
        c.setFillColor(colors.black)
        c.setFont("Helvetica-Bold", 10)
        c.drawString(65, height - 210, f"Candidate Roll No:   {booklet['roll']}")
        c.drawString(65, height - 230, f"Candidate Full Name: {booklet['name']}")
        c.drawString(65, height - 250, f"Examination Hall:    {booklet['seat']}")
        c.drawString(65, height - 270, f"Optical Barcode ID:  {booklet['barcode']}")

        # Instructions table
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, height - 320, "CANDIDATE INSTRUCTIONS & DECLARATION:")
        c.setFont("Helvetica", 8.5)
        instructions = [
            "1. Verify that this booklet contains 6 pages before commencing the examination.",
            "2. Do not write your name, roll number, or any distinguishing marks on any page other than Page 1.",
            "3. Anseris Digital Evaluation Platform scans this booklet and decouples your identity using optical barcodes.",
            "4. Identity sheets (Pages 1 & 2) will be cryptographically locked into the AES-256 Vault.",
            "5. The evaluator in Zone 2 will only evaluate pages 3 onwards under an anonymous identifier."
        ]
        y_inst = height - 340
        for inst in instructions:
            c.drawString(60, y_inst, inst)
            y_inst -= 18

        # Signature box
        c.rect(50, height - 470, 240, 45)
        c.rect(width - 290, height - 470, 240, 45)
        c.setFont("Helvetica", 8)
        c.drawString(60, height - 460, "Candidate Signature: __________________________")
        c.drawString(width - 280, height - 460, "Invigilator Verification Seal: [VERIFIED]")

        # Footer
        c.setFont("Helvetica-Oblique", 8)
        c.drawCentredString(width / 2, 30, f"Batch Booklet #{b_idx} · Page 1 of 6 · Document Ref: {booklet['barcode']}")
        c.showPage()

        # ---------------- PAGE 2: Instructions & Rubrics Cover Sheet ----------------
        c.setFont("Helvetica-Bold", 13)
        c.drawCentredString(width / 2, height - 50, "EXAMINATION QUESTION PAPER & RUBRIC SUMMARY")
        c.line(50, height - 60, width - 50, height - 60)

        c.setFont("Helvetica", 9)
        c.drawString(50, height - 85, "COURSE: 24CS501 · OPERATING SYSTEMS | MAX MARKS: 70 | DURATION: 3 HOURS")

        # Rubric Grid
        c.rect(50, height - 230, width - 100, 130)
        c.setFont("Helvetica-Bold", 9)
        c.drawString(60, height - 105, "Section A: Multiple Choice Questions (10 Questions x 1 Mark = 10 Marks)")
        c.drawString(60, height - 125, "Section B: Short Answer Questions (4 Questions x 5 Marks = 20 Marks)")
        c.drawString(60, height - 145, "Section C: Long Comprehensive Questions (4 Questions x 10 Marks = 40 Marks)")
        c.setFont("Helvetica", 8.5)
        c.drawString(60, height - 175, "Zone 3 Marking Rubric: Steppers 0.5 increments. Maximum achievable score: 70.0.")
        c.drawString(60, height - 195, "Evaluation Mode: Anonymous Double-Blind Evaluation with 15% Moderation Delta Trigger.")

        c.setFillColor(colors.HexColor("#EFF6FF"))
        c.rect(50, height - 370, width - 100, 120, fill=1, stroke=1)
        c.setFillColor(colors.HexColor("#1E40AF"))
        c.setFont("Helvetica-Bold", 10)
        c.drawString(65, height - 260, "PAGE 2: INSTRUCTIONS & BLANK MARGIN WORKSPACE")
        c.setFont("Helvetica", 8.5)
        c.drawString(65, height - 285, "This sheet is classified as part of the student administrative header.")
        c.drawString(65, height - 305, "The Anseris Ingestion Worker automatically suppresses Pages 1 and 2.")
        c.drawString(65, height - 325, "Faculty evaluators will begin evaluation starting from Page 3.")

        c.setFont("Helvetica-Oblique", 8)
        c.setFillColor(colors.black)
        c.drawCentredString(width / 2, 30, f"Batch Booklet #{b_idx} · Page 2 of 6 · Document Ref: {booklet['barcode']}")
        c.showPage()

        # ---------------- PAGE 3: Student Answer Sheet (Section A & B) ----------------
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, height - 50, f"ANSWER SCRIPT · SECTION A & B")
        c.setFont("Helvetica", 9)
        c.drawRightString(width - 50, height - 50, f"Booklet Code: {booklet['barcode']}")
        c.line(50, height - 58, width - 50, height - 58)

        # Draw answer lines
        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, height - 85, "Q.1 [CPU Scheduling Analysis - 5 Marks]:")
        c.setFont("Times-Roman", 10.5)
        text_obj = c.beginText(60, height - 105)
        text_obj.setFont("Times-Italic", 10)
        text_obj.textLines(booklet["ans_q1"])
        c.drawText(text_obj)

        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, height - 220, "Q.2 [Deadlock Characterization & Banker's Algorithm - 5 Marks]:")
        text_obj = c.beginText(60, height - 240)
        text_obj.setFont("Times-Italic", 10)
        text_obj.textLines(booklet["ans_q2"])
        c.drawText(text_obj)

        # Visual margin ruling
        c.setStrokeColor(colors.lightgrey)
        c.line(45, 50, 45, height - 60)

        c.setFont("Helvetica-Oblique", 8)
        c.drawCentredString(width / 2, 30, f"Batch Booklet #{b_idx} · Page 3 of 6 (Evaluable Page 1)")
        c.showPage()

        # ---------------- PAGE 4: Student Answer Sheet (Section B Continued) ----------------
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, height - 50, f"ANSWER SCRIPT · SECTION B (CONT.)")
        c.drawRightString(width - 50, height - 50, f"Booklet Code: {booklet['barcode']}")
        c.line(50, height - 58, width - 50, height - 58)

        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, height - 85, "Q.3 [Memory Management: Paging vs Segmentation - 5 Marks]:")
        text_obj = c.beginText(60, height - 105)
        text_obj.setFont("Times-Italic", 10)
        text_obj.textLines(booklet["ans_q3"])
        c.drawText(text_obj)

        # Draw illustrative diagram
        c.setStrokeColor(colors.black)
        c.rect(100, height - 280, 160, 80)
        c.rect(300, height - 280, 160, 80)
        c.setFont("Helvetica", 8.5)
        c.drawCentredString(180, height - 220, "Logical Address")
        c.drawCentredString(180, height - 240, "[Page # | Offset]")
        c.drawCentredString(380, height - 220, "Physical Memory")
        c.drawCentredString(380, height - 240, "[Frame # | Offset]")
        c.line(260, height - 240, 300, height - 240)

        c.setFont("Helvetica-Oblique", 8)
        c.drawCentredString(width / 2, 30, f"Batch Booklet #{b_idx} · Page 4 of 6 (Evaluable Page 2)")
        c.showPage()

        # ---------------- PAGE 5: Student Answer Sheet (Section C Long Answer) ----------------
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, height - 50, f"ANSWER SCRIPT · SECTION C (LONG ANSWER)")
        c.drawRightString(width - 50, height - 50, f"Booklet Code: {booklet['barcode']}")
        c.line(50, height - 58, width - 50, height - 58)

        c.setFont("Helvetica-Bold", 10)
        c.drawString(50, height - 85, "Q.4 [Concurrency & Process Synchronization - 10 Marks]:")
        text_obj = c.beginText(60, height - 105)
        text_obj.setFont("Times-Italic", 10)
        text_obj.textLines(booklet["ans_q4"])
        c.drawText(text_obj)

        # Pseudo-code box
        c.rect(60, height - 320, width - 120, 120)
        c.setFont("Courier", 9)
        code_lines = [
            "semaphore mutex = 1;",
            "semaphore empty = N;",
            "semaphore full = 0;",
            "",
            "void producer() {",
            "    while (true) {",
            "        produce_item(&item);",
            "        wait(empty);",
            "        wait(mutex);",
            "        insert_item(item);",
            "        signal(mutex);",
            "        signal(full);",
            "    }",
            "}"
        ]
        y_c = height - 215
        for cl in code_lines:
            c.drawString(75, y_c, cl)
            y_c -= 12

        c.setFont("Helvetica-Oblique", 8)
        c.drawCentredString(width / 2, 30, f"Batch Booklet #{b_idx} · Page 5 of 6 (Evaluable Page 3)")
        c.showPage()

        # ---------------- PAGE 6: Student Answer Sheet Conclusion & Rough Work ----------------
        c.setFont("Helvetica-Bold", 12)
        c.drawString(50, height - 50, f"ANSWER SCRIPT · ROUGH WORK & SUMMARY")
        c.drawRightString(width - 50, height - 50, f"Booklet Code: {booklet['barcode']}")
        c.line(50, height - 58, width - 50, height - 58)

        c.setFont("Helvetica-Oblique", 9)
        c.drawString(50, height - 85, "End of Answer Booklet. Total questions attempted: 4 (Section B & C).")
        
        c.setStrokeColor(colors.gray)
        c.rect(50, height - 300, width - 100, 180)
        c.drawString(60, height - 130, "Rough Calculations for Average Waiting Time:")
        c.drawString(60, height - 150, "P1: Arrival=0, Burst=8 -> Finish=17, WT=9")
        c.drawString(60, height - 170, "P2: Arrival=1, Burst=4 -> Finish=5,  WT=0")
        c.drawString(60, height - 190, "P3: Arrival=2, Burst=9 -> Finish=26, WT=15")
        c.drawString(60, height - 210, "Average WT = (9 + 0 + 15) / 3 = 8.0 ms")

        c.setFont("Helvetica-Bold", 10)
        c.drawCentredString(width / 2, 60, "— END OF CANDIDATE SCRIPT —")
        c.setFont("Helvetica-Oblique", 8)
        c.drawCentredString(width / 2, 30, f"Batch Booklet #{b_idx} · Page 6 of 6 (Evaluable Page 4)")
        c.showPage()

    c.save()
    size_kb = round(os.path.getsize(OUTPUT_PDF) / 1024, 1)
    print(f"[SUCCESS] Generated realistic examination batch PDF successfully!")
    print(f"    File: {OUTPUT_PDF}")
    print(f"    Pages: 24 pages across 4 booklets")
    print(f"    Size: {size_kb} KB")

if __name__ == "__main__":
    generate_pdf()
