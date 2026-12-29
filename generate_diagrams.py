"""
generate_diagrams.py - Generates standalone, perfectly-scaled SVG & PNG diagrams
for G-Eval Digital Examination Evaluation Platform.
Each diagram is rendered with exact 16:9 / landscape aspect ratio, no excess whitespace,
and branded with 'G-Eval'.
"""

import os
import subprocess
from pathlib import Path
import fitz  # PyMuPDF

OUTPUT_DIR = Path(r"c:\Users\LENOVO\Downloads\Capstone_Project\images_generated")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
TEMPLATE_IMG_DIR = Path(r"c:\Users\LENOVO\Downloads\Review_2_Template__CSE_\images\illustrate")
TEMPLATE_IMG_DIR.mkdir(parents=True, exist_ok=True)

HTML_FILE = OUTPUT_DIR / "diagrams_render.html"

html_code = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  @page {
    size: 1400px 850px;
    margin: 0;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    margin: 0;
    padding: 0;
  }
  .diagram-slide {
    width: 1400px;
    height: 850px;
    padding: 20px 25px;
    background: #ffffff;
    page-break-after: always;
    position: relative;
    overflow: hidden;
  }
  .diagram-title {
    font-size: 21px;
    font-weight: 700;
    color: #007367;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .diagram-subtitle {
    font-size: 12.5px;
    color: #64748b;
    margin-bottom: 14px;
  }
  svg {
    width: 1350px;
    height: 740px;
    display: block;
  }
  svg path:not([fill]) {
    fill: none;
  }
  path[stroke] {
    fill: none;
  }
  text {
    font-family: 'Segoe UI', system-ui, sans-serif;
  }
</style>
</head>
<body>

<!-- DIAGRAM 1: SYSTEM ARCHITECTURE -->
<div class="diagram-slide" id="diag_architecture">
  <div class="diagram-title">
    <span style="background:#007367;color:white;padding:2px 8px;border-radius:4px;font-size:13px;">FIGURE 7.1</span>
    G-Eval Enterprise 4-Tier System Architecture
  </div>
  <div class="diagram-subtitle">Decoupled presentation, asynchronous application services, AES-256-GCM vault, and cryptographic audit ledgers</div>
  <svg viewBox="0 0 1350 720">
    <defs>
      <linearGradient id="gradTeal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#007367"/>
        <stop offset="100%" stop-color="#005249"/>
      </linearGradient>
      <linearGradient id="gradBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>
      <linearGradient id="gradPurple" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7c3aed"/>
        <stop offset="100%" stop-color="#6d28d9"/>
      </linearGradient>
      <linearGradient id="gradSlate" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
      <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity="0.08"/>
      </filter>
      <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 8 5 L 0 9 z" fill="#007367" />
      </marker>
      <marker id="arrowBlue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 8 5 L 0 9 z" fill="#0284c7" />
      </marker>
    </defs>

    <!-- TIER 1: PRESENTATION TIER -->
    <rect x="30" y="20" width="280" height="660" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <rect x="30" y="20" width="280" height="42" rx="10" fill="url(#gradTeal)"/>
    <text x="170" y="47" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="bold">1. CLIENT PRESENTATION TIER</text>
    <text x="170" y="80" text-anchor="middle" fill="#64748b" font-size="11">React 19, TypeScript, Tailwind CSS</text>

    <!-- Modules inside Tier 1 -->
    <g transform="translate(48, 100)">
      <rect x="0" y="0" width="244" height="90" rx="8" fill="#ffffff" stroke="#007367" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#007367" font-size="13" font-weight="bold">Faculty 3-Zone Workspace</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• Zone 1: Page Thumbnail & Nav</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Zone 2: Multi-layer Vector Canvas</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Zone 3: Rubric Guardrails & Auto-Sum</text>
    </g>

    <g transform="translate(48, 205)">
      <rect x="0" y="0" width="244" height="85" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Controller Command Center</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• Course & Exam Schedule Setup</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Ingestion Pipeline Monitoring</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Cohort Analytics & Publishing</text>
    </g>

    <g transform="translate(48, 305)">
      <rect x="0" y="0" width="244" height="85" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Moderator 3-Pane Console</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• Automated Delta Variance Alerts</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Dual-Evaluator Marks Comparison</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Justified Score Reconciliation</text>
    </g>

    <g transform="translate(48, 405)">
      <rect x="0" y="0" width="244" height="75" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Scanner & Exception Queue</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• PDF Batch Upload (PyPDF)</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Barcode Exception Correction</text>
    </g>

    <g transform="translate(48, 495)">
      <rect x="0" y="0" width="244" height="75" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Coordinator Allocation Matrix</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• 5 Dynamic Heuristics Execution</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Live Quota & Velocity Monitor</text>
    </g>

    <g transform="translate(48, 585)">
      <rect x="0" y="0" width="244" height="75" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Auditor Verification Portal</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• SHA-256 Hash Ledger Inspection</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Proof of Tamper Non-repudiation</text>
    </g>

    <!-- ARROWS TIER 1 -> TIER 2 -->
    <path d="M 310 150 L 370 150" stroke="#007367" stroke-width="2" marker-end="url(#arrow)"/>
    <path d="M 310 350 L 370 350" stroke="#007367" stroke-width="2" marker-end="url(#arrow)"/>
    <path d="M 310 540 L 370 540" stroke="#007367" stroke-width="2" marker-end="url(#arrow)"/>

    <!-- TIER 2: APPLICATION SERVICES TIER -->
    <rect x="370" y="20" width="310" height="660" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <rect x="370" y="20" width="310" height="42" rx="10" fill="url(#gradBlue)"/>
    <text x="525" y="47" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="bold">2. APPLICATION SERVICES TIER</text>
    <text x="525" y="80" text-anchor="middle" fill="#64748b" font-size="11">FastAPI (Python 3.13), Uvicorn & Apache Tomcat</text>

    <!-- Modules inside Tier 2 -->
    <g transform="translate(390, 100)">
      <rect x="0" y="0" width="270" height="95" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0369a1" font-size="13" font-weight="bold">Ingestion & Barcode Decoupling</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• PyPDF Automated Script Splitting</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Cover Page Suppression (pp. 1-2)</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Barcode Parsing & Opaque Tokens</text>
      <text x="15" y="90" fill="#475569" font-size="10.5">• Exception Flow Catch & Retry</text>
    </g>

    <g transform="translate(390, 210)">
      <rect x="0" y="0" width="270" height="100" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Dynamic Allocation Engine</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• Equal-Split Round-Robin Heuristic</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Velocity-Weighted Adaptive Balancer</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Subject Expertise Domain Affinity</text>
      <text x="15" y="92" fill="#475569" font-size="10.5">• SLA-Priority Emergency Reallocation</text>
    </g>

    <g transform="translate(390, 325)">
      <rect x="0" y="0" width="270" height="95" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Evaluation & Scoring Engine</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• 0.5-Step Marks Stepper Guardrails</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Rubric Sub-part Ceiling Enforcement</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Real-time Automated Totaling (0 Error)</text>
      <text x="15" y="90" fill="#475569" font-size="10.5">• 800ms Debounced State Autosave</text>
    </g>

    <g transform="translate(390, 435)">
      <rect x="0" y="0" width="270" height="95" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Moderation & Variance Radar</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• Statistical Delta Alert (|E1-E2| > 15%)</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Multi-Examiner Discrepancy Queue</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Final Score Arbiter & Justification Log</text>
    </g>

    <g transform="translate(390, 545)">
      <rect x="0" y="0" width="270" height="115" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Security & Audit Engine</text>
      <text x="15" y="44" fill="#475569" font-size="10.5">• Stateless JWT Role-Based Access Control</text>
      <text x="15" y="60" fill="#475569" font-size="10.5">• Sequential SHA-256 Event Chaining</text>
      <text x="15" y="76" fill="#475569" font-size="10.5">• Dual-Controller TOTP Quorum Verification</text>
      <text x="15" y="92" fill="#475569" font-size="10.5">• Merkle Tree Hash Ledger Verification</text>
    </g>

    <!-- ARROWS TIER 2 -> TIER 3 & 4 -->
    <path d="M 680 150 L 740 150" stroke="#0284c7" stroke-width="2" marker-end="url(#arrowBlue)"/>
    <path d="M 680 370 L 740 370" stroke="#0284c7" stroke-width="2" marker-end="url(#arrowBlue)"/>
    <path d="M 680 580 L 740 580" stroke="#0284c7" stroke-width="2" marker-end="url(#arrowBlue)"/>

    <!-- TIER 3: SECURITY & CRYPTOGRAPHIC VAULT -->
    <rect x="740" y="20" width="280" height="660" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <rect x="740" y="20" width="280" height="42" rx="10" fill="url(#gradPurple)"/>
    <text x="880" y="47" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="bold">3. SECURITY & VAULT TIER</text>
    <text x="880" y="80" text-anchor="middle" fill="#64748b" font-size="11">Zero-Knowledge Decoupling & Cryptography</text>

    <!-- Modules inside Tier 3 -->
    <g transform="translate(758, 100)">
      <rect x="0" y="0" width="244" height="150" rx="8" fill="#ffffff" stroke="#7c3aed" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#6d28d9" font-size="13" font-weight="bold">Identity Vault (AES-256-GCM)</text>
      <text x="15" y="46" fill="#475569" font-size="10.5">• PBKDF2 Master Key Derivation</text>
      <text x="15" y="64" fill="#475569" font-size="10.5">• 128-bit Authentication GCM Tag</text>
      <text x="15" y="82" fill="#475569" font-size="10.5">• Student Roll No Encrypted at Rest</text>
      <text x="15" y="100" fill="#475569" font-size="10.5">• Evaluators see ONLY Opaque Tokens</text>
      <text x="15" y="118" fill="#475569" font-size="10.5">• Zero Unilateral Admin Exposure</text>
      <text x="15" y="136" fill="#059669" font-size="10.5" font-weight="bold">✓ Provable Blind Grading</text>
    </g>

    <g transform="translate(758, 270)">
      <rect x="0" y="0" width="244" height="180" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Dual-Controller Ceremony</text>
      <text x="15" y="46" fill="#475569" font-size="10.5">• Controller 1 Authentication (TOTP)</text>
      <text x="15" y="64" fill="#475569" font-size="10.5">• Controller 2 Authentication (TOTP)</text>
      <text x="15" y="82" fill="#475569" font-size="10.5">• Formal Justification Logging</text>
      <text x="15" y="100" fill="#475569" font-size="10.5">• Threshold Signature Validation</text>
      <text x="15" y="118" fill="#475569" font-size="10.5">• Decoupled Result Merging</text>
      <text x="15" y="138" fill="#475569" font-size="10.5">• Pre-requisite: 100% Locked Scripts</text>
      <text x="15" y="160" fill="#7c3aed" font-size="10.5" font-weight="bold">🛡️ Tamper-Proof Unsealing</text>
    </g>

    <g transform="translate(758, 470)">
      <rect x="0" y="0" width="244" height="190" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Immutable Audit Chain</text>
      <text x="15" y="46" fill="#475569" font-size="10.5">• H_n = SHA-256(H_{n-1} || Event)</text>
      <text x="15" y="64" fill="#475569" font-size="10.5">• Event: Mark Commit, Lock, Edit</text>
      <text x="15" y="82" fill="#475569" font-size="10.5">• Cryptographic Seal Timestamping</text>
      <text x="15" y="100" fill="#475569" font-size="10.5">• Non-Repudiation for Reviewers</text>
      <text x="15" y="118" fill="#475569" font-size="10.5">• Genesis Block Verification</text>
      <text x="15" y="138" fill="#475569" font-size="10.5">• 100% Forensically Auditable</text>
      <text x="15" y="160" fill="#0284c7" font-size="10.5" font-weight="bold">🔗 Sequential Hash Ledger</text>
    </g>

    <!-- ARROWS TIER 3 -> TIER 4 -->
    <path d="M 1020 180 L 1070 180" stroke="#7c3aed" stroke-width="2" marker-end="url(#arrow)"/>
    <path d="M 1020 370 L 1070 370" stroke="#7c3aed" stroke-width="2" marker-end="url(#arrow)"/>
    <path d="M 1020 560 L 1070 560" stroke="#7c3aed" stroke-width="2" marker-end="url(#arrow)"/>

    <!-- TIER 4: DATA & STORAGE TIER -->
    <rect x="1070" y="20" width="250" height="660" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <rect x="1070" y="20" width="250" height="42" rx="10" fill="url(#gradSlate)"/>
    <text x="1195" y="47" text-anchor="middle" fill="#ffffff" font-size="15" font-weight="bold">4. DATA & STORAGE TIER</text>
    <text x="1195" y="80" text-anchor="middle" fill="#64748b" font-size="11">ACID Relational DB & Blob Store</text>

    <!-- Modules inside Tier 4 -->
    <g transform="translate(1088, 100)">
      <rect x="0" y="0" width="214" height="150" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Relational Database</text>
      <text x="15" y="46" fill="#475569" font-size="10.5">• SQLite WAL / PostgreSQL</text>
      <text x="15" y="64" fill="#475569" font-size="10.5">• SQLAlchemy 2.0 ORM</text>
      <text x="15" y="82" fill="#475569" font-size="10.5">• ACID Transaction Isolation</text>
      <text x="15" y="100" fill="#475569" font-size="10.5">• Relational Mark Schemas</text>
      <text x="15" y="118" fill="#475569" font-size="10.5">• Normalized Indexing</text>
      <text x="15" y="136" fill="#059669" font-size="10.5" font-weight="bold">💾 High Concurrency</text>
    </g>

    <g transform="translate(1088, 270)">
      <rect x="0" y="0" width="214" height="180" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Script Blob Storage</text>
      <text x="15" y="46" fill="#475569" font-size="10.5">• Scanned Multi-Page PDFs</text>
      <text x="15" y="64" fill="#475569" font-size="10.5">• Sharded File Directory</text>
      <text x="15" y="82" fill="#475569" font-size="10.5">• Secure Storage Permissions</text>
      <text x="15" y="100" fill="#475569" font-size="10.5">• Vector Annotation JSON</text>
      <text x="15" y="118" fill="#475569" font-size="10.5">• Layered Coordinate Paths</text>
      <text x="15" y="138" fill="#475569" font-size="10.5">• Fast Local Cache Access</text>
      <text x="15" y="160" fill="#0284c7" font-size="10.5" font-weight="bold">📁 PDF & Stroke Storage</text>
    </g>

    <g transform="translate(1088, 470)">
      <rect x="0" y="0" width="214" height="190" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" filter="url(#shadow)"/>
      <text x="15" y="24" fill="#0f172a" font-size="13" font-weight="bold">Audit & Backup Archive</text>
      <text x="15" y="46" fill="#475569" font-size="10.5">• Append-Only Audit Table</text>
      <text x="15" y="64" fill="#475569" font-size="10.5">• Cryptographic Checkpoints</text>
      <text x="15" y="82" fill="#475569" font-size="10.5">• Automated WAL Snapshots</text>
      <text x="15" y="100" fill="#475569" font-size="10.5">• Disaster Recovery Backups</text>
      <text x="15" y="118" fill="#475569" font-size="10.5">• Result Publication Ledger</text>
      <text x="15" y="138" fill="#475569" font-size="10.5">• Complete Historical Log</text>
      <text x="15" y="160" fill="#7c3aed" font-size="10.5" font-weight="bold">🔒 Immutable Data Store</text>
    </g>
  </svg>
</div>

<!-- DIAGRAM 2: PROPOSED METHODOLOGY -->
<div class="diagram-slide" id="diag_methodology">
  <div class="diagram-title">
    <span style="background:#007367;color:white;padding:2px 8px;border-radius:4px;font-size:13px;">FIGURE 5.1 / 6.1</span>
    G-Eval Proposed Methodology Framework (Input to Output Pipeline)
  </div>
  <div class="diagram-subtitle">Comprehensive transformation from physical handwritten answer booklets to cryptographically verified published university grades</div>
  <svg viewBox="0 0 1350 720">
    <!-- 6 Sequential Pipeline Stages -->
    <g transform="translate(20, 60)">
      <!-- Stage 1 -->
      <rect x="0" y="0" width="200" height="520" rx="10" fill="#f8fafc" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="45" rx="10" fill="#007367"/>
      <text x="100" y="28" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">STAGE 1: INGESTION</text>
      <text x="100" y="70" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="bold">Physical Scans → PDFs</text>
      
      <circle cx="100" cy="120" r="30" fill="#e6f1f0" stroke="#007367" stroke-width="1.5"/>
      <text x="100" y="126" text-anchor="middle" fill="#007367" font-size="22">📄</text>

      <text x="15" y="180" fill="#475569" font-size="11">• University Booklet Scans</text>
      <text x="15" y="210" fill="#475569" font-size="11">• PyPDF Batch Splitting</text>
      <text x="15" y="240" fill="#475569" font-size="11">• 300 DPI Resolution</text>
      <text x="15" y="270" fill="#475569" font-size="11">• Multi-Page Script Indexing</text>
      <text x="15" y="300" fill="#475569" font-size="11">• Identity Suppression (pp. 1-2)</text>
      <text x="15" y="330" fill="#475569" font-size="11">• Exception Queue on Errors</text>
      <rect x="15" y="440" width="170" height="60" rx="6" fill="#e6f1f0"/>
      <text x="100" y="465" text-anchor="middle" fill="#007367" font-size="11" font-weight="bold">Input Artifact:</text>
      <text x="100" y="485" text-anchor="middle" fill="#0f172a" font-size="10.5">Raw Batch Scanned PDF</text>
    </g>

    <path d="M 225 320 L 245 320" stroke="#007367" stroke-width="2.5" marker-end="url(#arrow)"/>

    <!-- Stage 2 -->
    <g transform="translate(245, 60)">
      <rect x="0" y="0" width="200" height="520" rx="10" fill="#f8fafc" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="45" rx="10" fill="#0284c7"/>
      <text x="100" y="28" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">STAGE 2: DECOUPLING</text>
      <text x="100" y="70" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="bold">Barcode Masking Vault</text>
      
      <circle cx="100" cy="120" r="30" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
      <text x="100" y="126" text-anchor="middle" fill="#0284c7" font-size="22">🔐</text>

      <text x="15" y="180" fill="#475569" font-size="11">• 1D/2D Barcode Extraction</text>
      <text x="15" y="210" fill="#475569" font-size="11">• AES-256-GCM Encryption</text>
      <text x="15" y="240" fill="#475569" font-size="11">• PBKDF2 Key Derivation</text>
      <text x="15" y="270" fill="#475569" font-size="11">• Opaque Token Issuance</text>
      <text x="15" y="295" fill="#0284c7" font-size="10" font-weight="bold">  e.g. ANON-24OS-8821</text>
      <text x="15" y="325" fill="#475569" font-size="11">• Total Identity Isolation</text>
      <rect x="15" y="440" width="170" height="60" rx="6" fill="#e0f2fe"/>
      <text x="100" y="465" text-anchor="middle" fill="#0284c7" font-size="11" font-weight="bold">Intermediate State:</text>
      <text x="100" y="485" text-anchor="middle" fill="#0f172a" font-size="10.5">Encrypted Vault Mapping</text>
    </g>

    <path d="M 450 320 L 470 320" stroke="#0284c7" stroke-width="2.5" marker-end="url(#arrowBlue)"/>

    <!-- Stage 3 -->
    <g transform="translate(470, 60)">
      <rect x="0" y="0" width="200" height="520" rx="10" fill="#f8fafc" stroke="#7c3aed" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="45" rx="10" fill="#7c3aed"/>
      <text x="100" y="28" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">STAGE 3: ALLOCATION</text>
      <text x="100" y="70" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="bold">Dynamic Workload Engine</text>
      
      <circle cx="100" cy="120" r="30" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.5"/>
      <text x="100" y="126" text-anchor="middle" fill="#7c3aed" font-size="22">⚡</text>

      <text x="15" y="180" fill="#475569" font-size="11">• 5 Optimization Heuristics</text>
      <text x="15" y="210" fill="#475569" font-size="11">• Velocity-Weighted Adaptive</text>
      <text x="15" y="240" fill="#475569" font-size="11">• Real-time Quota Balancing</text>
      <text x="15" y="270" fill="#475569" font-size="11">• Emergency Script Recall</text>
      <text x="15" y="300" fill="#475569" font-size="11">• Deadlock & Bottleneck Free</text>
      <text x="15" y="330" fill="#475569" font-size="11">• SLA Deadline Prioritization</text>
      <rect x="15" y="440" width="170" height="60" rx="6" fill="#ede9fe"/>
      <text x="100" y="465" text-anchor="middle" fill="#7c3aed" font-size="11" font-weight="bold">Intermediate State:</text>
      <text x="100" y="485" text-anchor="middle" fill="#0f172a" font-size="10.5">Faculty Script Queues</text>
    </g>

    <path d="M 675 320 L 695 320" stroke="#7c3aed" stroke-width="2.5" marker-end="url(#arrow)"/>

    <!-- Stage 4 -->
    <g transform="translate(695, 60)">
      <rect x="0" y="0" width="200" height="520" rx="10" fill="#f8fafc" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="45" rx="10" fill="#007367"/>
      <text x="100" y="28" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">STAGE 4: EVALUATION</text>
      <text x="100" y="70" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="bold">3-Zone Faculty Workspace</text>
      
      <circle cx="100" cy="120" r="30" fill="#e6f1f0" stroke="#007367" stroke-width="1.5"/>
      <text x="100" y="126" text-anchor="middle" fill="#007367" font-size="22">✍️</text>

      <text x="15" y="180" fill="#475569" font-size="11">• Multi-layer Vector Canvas</text>
      <text x="15" y="210" fill="#475569" font-size="11">• Pen, High, Tick (✓), Cross (✗)</text>
      <text x="15" y="240" fill="#475569" font-size="11">• Per-Question Rubric Stepper</text>
      <text x="15" y="270" fill="#475569" font-size="11">• Max Ceilings Guaranteed</text>
      <text x="15" y="300" fill="#475569" font-size="11">• Auto-Sum (0 Human Error)</text>
      <text x="15" y="330" fill="#475569" font-size="11">• 800ms Autosave Telemetry</text>
      <rect x="15" y="440" width="170" height="60" rx="6" fill="#e6f1f0"/>
      <text x="100" y="465" text-anchor="middle" fill="#007367" font-size="11" font-weight="bold">Intermediate State:</text>
      <text x="100" y="485" text-anchor="middle" fill="#0f172a" font-size="10.5">Annotated Vector Script</text>
    </g>

    <path d="M 900 320 L 920 320" stroke="#007367" stroke-width="2.5" marker-end="url(#arrow)"/>

    <!-- Stage 5 -->
    <g transform="translate(920, 60)">
      <rect x="0" y="0" width="200" height="520" rx="10" fill="#f8fafc" stroke="#d97706" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="45" rx="10" fill="#d97706"/>
      <text x="100" y="28" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">STAGE 5: MODERATION</text>
      <text x="100" y="70" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="bold">Variance Radar & Review</text>
      
      <circle cx="100" cy="120" r="30" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <text x="100" y="126" text-anchor="middle" fill="#d97706" font-size="22">⚖️</text>

      <text x="15" y="180" fill="#475569" font-size="11">• Delta Alert: |E1-E2| > 15%</text>
      <text x="15" y="210" fill="#475569" font-size="11">• 3-Pane Comparative Screen</text>
      <text x="15" y="240" fill="#475569" font-size="11">• Examiner Marks Side-by-Side</text>
      <text x="15" y="270" fill="#475569" font-size="11">• Moderator Score Override</text>
      <text x="15" y="300" fill="#475569" font-size="11">• Mandatory Justification Log</text>
      <text x="15" y="330" fill="#475569" font-size="11">• Formal Reviewer Sign-Off</text>
      <rect x="15" y="440" width="170" height="60" rx="6" fill="#fef3c7"/>
      <text x="100" y="465" text-anchor="middle" fill="#d97706" font-size="11" font-weight="bold">Intermediate State:</text>
      <text x="100" y="485" text-anchor="middle" fill="#0f172a" font-size="10.5">Reconciled Final Scores</text>
    </g>

    <path d="M 1125 320 L 1145 320" stroke="#d97706" stroke-width="2.5" marker-end="url(#arrow)"/>

    <!-- Stage 6 -->
    <g transform="translate(1145, 60)">
      <rect x="0" y="0" width="185" height="520" rx="10" fill="#f8fafc" stroke="#059669" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="185" height="45" rx="10" fill="#059669"/>
      <text x="92" y="28" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">STAGE 6: PUBLISH</text>
      <text x="92" y="70" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="bold">Audit & Ceremony</text>
      
      <circle cx="92" cy="120" r="30" fill="#d1fae5" stroke="#059669" stroke-width="1.5"/>
      <text x="92" y="126" text-anchor="middle" fill="#059669" font-size="22">🎓</text>

      <text x="12" y="180" fill="#475569" font-size="10.5">• Dual-Controller TOTP</text>
      <text x="12" y="210" fill="#475569" font-size="10.5">• Identity De-anonymize</text>
      <text x="12" y="240" fill="#475569" font-size="10.5">• SHA-256 Chained Hash</text>
      <text x="12" y="270" fill="#475569" font-size="10.5">• Tamper-Proof Audit Seal</text>
      <text x="12" y="300" fill="#475569" font-size="10.5">• SIS Grade Export</text>
      <text x="12" y="330" fill="#475569" font-size="10.5">• Academic Cohort Stats</text>
      <rect x="12" y="440" width="161" height="60" rx="6" fill="#d1fae5"/>
      <text x="92" y="465" text-anchor="middle" fill="#059669" font-size="11" font-weight="bold">Final Output:</text>
      <text x="92" y="485" text-anchor="middle" fill="#0f172a" font-size="10.5">Audited Grade Sheet</text>
    </g>

    <!-- Bottom summary banner -->
    <rect x="20" y="610" width="1310" height="70" rx="8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/>
    <text x="40" y="640" fill="#007367" font-size="13" font-weight="bold">Key System Guarantee:</text>
    <text x="210" y="640" fill="#334155" font-size="12">Decoupled identity at Stage 2 guarantees 100% blind marking during Stage 4. Marks can only be unmasked via two-person threshold ceremony at Stage 6.</text>
    <text x="40" y="665" fill="#475569" font-size="11">Total Processing Velocity: 3.5× faster turnaround | Arithmetic Errors: 0% | Tamper Resistance: SHA-256 sequential Merkle-sealed</text>
  </svg>
</div>

<!-- DIAGRAM 3: DFD LEVEL 0 & 1 -->
<div class="diagram-slide" id="diag_dfd">
  <div class="diagram-title">
    <span style="background:#007367;color:white;padding:2px 8px;border-radius:4px;font-size:13px;">FIGURE 7.2</span>
    G-Eval Data Flow Diagram (DFD Level 0 Context & Level 1 Operational Flow)
  </div>
  <div class="diagram-subtitle">Formal data store interactions, process transforms, and role boundary data packets</div>
  <svg viewBox="0 0 1350 720">
    <!-- LEFT: DFD LEVEL 0 (CONTEXT) -->
    <g transform="translate(10, 10)">
      <rect x="0" y="0" width="460" height="680" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="0" y="0" width="460" height="38" rx="10" fill="#007367"/>
      <text x="230" y="25" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="bold">DFD LEVEL 0: CONTEXT DIAGRAM</text>

      <!-- Central Entity -->
      <circle cx="230" cy="340" r="85" fill="#ffffff" stroke="#007367" stroke-width="3" filter="url(#shadow)"/>
      <circle cx="230" cy="340" r="77" fill="#e6f1f0"/>
      <text x="230" y="325" text-anchor="middle" fill="#007367" font-size="15" font-weight="bold">0.0</text>
      <text x="230" y="345" text-anchor="middle" fill="#007367" font-size="14" font-weight="bold">G-EVAL PLATFORM</text>
      <text x="230" y="365" text-anchor="middle" fill="#475569" font-size="10.5">Digital Evaluation System</text>

      <!-- External Entity 1: Scanner Operator -->
      <rect x="30" y="70" width="130" height="50" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="95" y="100" text-anchor="middle" fill="#0284c7" font-size="11" font-weight="bold">Scanner Operator</text>
      <path d="M 120 120 L 175 270" stroke="#0284c7" stroke-width="1.5" marker-end="url(#arrowBlue)"/>
      <text x="95" y="190" fill="#475569" font-size="9.5">Scanned PDFs</text>

      <!-- External Entity 2: Exam Controller -->
      <rect x="300" y="70" width="130" height="50" rx="6" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="365" y="100" text-anchor="middle" fill="#7c3aed" font-size="11" font-weight="bold">Exam Controller</text>
      <path d="M 340 120 L 285 270" stroke="#7c3aed" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="330" y="190" fill="#475569" font-size="9.5">Schedules / Vault Key</text>

      <!-- External Entity 3: Faculty Evaluator -->
      <rect x="20" y="315" width="120" height="50" rx="6" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="80" y="345" text-anchor="middle" fill="#007367" font-size="11" font-weight="bold">Faculty Evaluator</text>
      <path d="M 140 335 L 145 335" stroke="#007367" stroke-width="1.5"/>
      <path d="M 145 345 L 140 345" stroke="#007367" stroke-width="1.5"/>
      <text x="50" y="380" fill="#475569" font-size="9">Evaluations & Marks</text>

      <!-- External Entity 4: Reviewer / Moderator -->
      <rect x="30" y="560" width="130" height="50" rx="6" fill="#ffffff" stroke="#d97706" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="95" y="590" text-anchor="middle" fill="#d97706" font-size="11" font-weight="bold">Reviewer / Moderator</text>
      <path d="M 120 560 L 180 410" stroke="#d97706" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="95" y="490" fill="#475569" font-size="9.5">Arbitrated Marks</text>

      <!-- External Entity 5: Auditor -->
      <rect x="300" y="560" width="130" height="50" rx="6" fill="#ffffff" stroke="#059669" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="365" y="590" text-anchor="middle" fill="#059669" font-size="11" font-weight="bold">Auditor / System</text>
      <path d="M 340 560 L 280 410" stroke="#059669" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="325" y="490" fill="#475569" font-size="9.5">Cryptographic Audit</text>
    </g>

    <!-- RIGHT: DFD LEVEL 1 (DECOMPOSED) -->
    <g transform="translate(490, 10)">
      <rect x="0" y="0" width="840" height="680" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="0" y="0" width="840" height="38" rx="10" fill="#0284c7"/>
      <text x="420" y="25" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="bold">DFD LEVEL 1: DETAILED PROCESS DECOMPOSITION</text>

      <!-- Process 1.0 -->
      <circle cx="100" cy="110" r="42" fill="#ffffff" stroke="#007367" stroke-width="2" filter="url(#shadow)"/>
      <text x="100" y="100" text-anchor="middle" fill="#007367" font-size="12" font-weight="bold">1.0</text>
      <text x="100" y="118" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Ingestion &</text>
      <text x="100" y="132" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Barcode Mask</text>

      <!-- Data Store D1: Raw PDFs -->
      <rect x="230" y="70" width="170" height="35" fill="#ffffff" stroke="#64748b" stroke-width="1.2"/>
      <line x1="260" y1="70" x2="260" y2="105" stroke="#64748b" stroke-width="1.2"/>
      <text x="245" y="92" text-anchor="middle" fill="#64748b" font-size="11" font-weight="bold">D1</text>
      <text x="320" y="92" text-anchor="middle" fill="#0f172a" font-size="10.5">Scanned Scripts Store</text>

      <!-- Data Store D2: Encrypted Vault -->
      <rect x="230" y="125" width="170" height="35" fill="#ffffff" stroke="#7c3aed" stroke-width="1.2"/>
      <line x1="260" y1="125" x2="260" y2="160" stroke="#7c3aed" stroke-width="1.2"/>
      <text x="245" y="147" text-anchor="middle" fill="#7c3aed" font-size="11" font-weight="bold">D2</text>
      <text x="320" y="147" text-anchor="middle" fill="#6d28d9" font-size="10.5">Encrypted Identity Vault</text>

      <path d="M 142 100 L 230 87" stroke="#007367" stroke-width="1.5" marker-end="url(#arrow)"/>
      <path d="M 142 120 L 230 142" stroke="#7c3aed" stroke-width="1.5" marker-end="url(#arrow)"/>

      <!-- Process 2.0: Allocation -->
      <circle cx="520" cy="110" r="42" fill="#ffffff" stroke="#0284c7" stroke-width="2" filter="url(#shadow)"/>
      <text x="520" y="100" text-anchor="middle" fill="#0284c7" font-size="12" font-weight="bold">2.0</text>
      <text x="520" y="118" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Dynamic</text>
      <text x="520" y="132" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Allocation</text>

      <path d="M 400 87 L 478 100" stroke="#0284c7" stroke-width="1.5" marker-end="url(#arrowBlue)"/>

      <!-- Data Store D3: Allocation Quotas -->
      <rect x="640" y="90" width="170" height="35" fill="#ffffff" stroke="#64748b" stroke-width="1.2"/>
      <line x1="670" y1="90" x2="670" y2="125" stroke="#64748b" stroke-width="1.2"/>
      <text x="655" y="112" text-anchor="middle" fill="#64748b" font-size="11" font-weight="bold">D3</text>
      <text x="730" y="112" text-anchor="middle" fill="#0f172a" font-size="10.5">Faculty Allocation Map</text>

      <path d="M 562 110 L 640 107" stroke="#0284c7" stroke-width="1.5" marker-end="url(#arrowBlue)"/>

      <!-- Process 3.0: 3-Zone Workspace -->
      <circle cx="725" cy="270" r="48" fill="#ffffff" stroke="#007367" stroke-width="2" filter="url(#shadow)"/>
      <text x="725" y="255" text-anchor="middle" fill="#007367" font-size="13" font-weight="bold">3.0</text>
      <text x="725" y="273" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">3-Zone Vector</text>
      <text x="725" y="288" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Evaluation</text>

      <path d="M 725 125 L 725 222" stroke="#007367" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="735" y="175" fill="#475569" font-size="9.5">Opaque Script Queue</text>

      <!-- Data Store D4: Marks & Annotations -->
      <rect x="420" y="250" width="180" height="40" fill="#ffffff" stroke="#007367" stroke-width="1.2"/>
      <line x1="450" y1="250" x2="450" y2="290" stroke="#007367" stroke-width="1.2"/>
      <text x="435" y="275" text-anchor="middle" fill="#007367" font-size="11" font-weight="bold">D4</text>
      <text x="515" y="275" text-anchor="middle" fill="#007367" font-size="10.5">Evaluation Marks & Strokes</text>

      <path d="M 677 270 L 600 270" stroke="#007367" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="608" y="260" fill="#475569" font-size="9">Scores & Vector JSON</text>

      <!-- Process 4.0: Moderation -->
      <circle cx="300" cy="450" r="45" fill="#ffffff" stroke="#d97706" stroke-width="2" filter="url(#shadow)"/>
      <text x="300" y="440" text-anchor="middle" fill="#d97706" font-size="12" font-weight="bold">4.0</text>
      <text x="300" y="456" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Moderation &</text>
      <text x="300" y="470" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Variance Delta</text>

      <path d="M 470 290 L 335 415" stroke="#d97706" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="410" y="360" fill="#d97706" font-size="9.5">Flagged Scripts (|Δ| > 15%)</text>

      <!-- Process 5.0: Audit & Publishing Ceremony -->
      <circle cx="560" cy="560" r="48" fill="#ffffff" stroke="#059669" stroke-width="2" filter="url(#shadow)"/>
      <text x="560" y="545" text-anchor="middle" fill="#059669" font-size="12" font-weight="bold">5.0</text>
      <text x="560" y="563" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Publishing &</text>
      <text x="560" y="577" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="bold">Audit Ledger</text>

      <path d="M 345 460 L 512 550" stroke="#059669" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="390" y="520" fill="#059669" font-size="9.5">Reconciled Final Scores</text>

      <!-- Data Store D5: Immutable Ledger -->
      <rect x="230" y="540" width="180" height="40" fill="#ffffff" stroke="#059669" stroke-width="1.2"/>
      <line x1="260" y1="540" x2="260" y2="580" stroke="#059669" stroke-width="1.2"/>
      <text x="245" y="565" text-anchor="middle" fill="#059669" font-size="11" font-weight="bold">D5</text>
      <text x="320" y="565" text-anchor="middle" fill="#059669" font-size="10.5">SHA-256 Audit Ledger</text>

      <path d="M 512 560 L 410 560" stroke="#059669" stroke-width="1.5" marker-end="url(#arrow)"/>

      <!-- Re-link D2 (Vault) to 5.0 for De-anonymization -->
      <path d="M 315 160 L 315 250 L 530 515" fill="none" stroke="#7c3aed" stroke-dasharray="4,4" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="250" y="210" fill="#7c3aed" font-size="9.5">Dual TOTP Unsealing Ceremony</text>
    </g>
  </svg>
</div>

<!-- DIAGRAM 4: PROJECT WORKFLOW (PHASES) -->
<div class="diagram-slide" id="diag_workflow">
  <div class="diagram-title">
    <span style="background:#007367;color:white;padding:2px 8px;border-radius:4px;font-size:13px;">FIGURE 6.1</span>
    G-Eval Project Implementation Phases & Life-Cycle Workflow
  </div>
  <div class="diagram-subtitle">Milestones spanning inception, ingestion, blind marking, statistical moderation, and publication</div>
  <svg viewBox="0 0 1350 720">
    <g transform="translate(40, 50)">
      <!-- Phase 1 -->
      <rect x="0" y="0" width="280" height="260" rx="10" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="280" height="38" rx="10" fill="#007367"/>
      <text x="140" y="25" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">PHASE 1: INGESTION & VAULT</text>
      <text x="15" y="65" fill="#007367" font-size="12" font-weight="bold">Barcode Masking & Separation</text>
      <text x="15" y="90" fill="#475569" font-size="11">• Ingestion of scanned PDF batches</text>
      <text x="15" y="112" fill="#475569" font-size="11">• Automatic barcode recognition</text>
      <text x="15" y="134" fill="#475569" font-size="11">• Cover page suppression (pp. 1-2)</text>
      <text x="15" y="156" fill="#475569" font-size="11">• PBKDF2 + AES-256-GCM cipher</text>
      <text x="15" y="178" fill="#475569" font-size="11">• Exception handling queue for failed scans</text>
      <text x="15" y="200" fill="#475569" font-size="11">• Candidate identity securely decoupled</text>
      <rect x="15" y="220" width="250" height="26" rx="4" fill="#e6f1f0"/>
      <text x="140" y="238" text-anchor="middle" fill="#007367" font-size="11" font-weight="bold">Milestone: 100% Opaque Ingestion</text>

      <!-- Arrow Phase 1 -> Phase 2 -->
      <path d="M 280 130 L 330 130" stroke="#007367" stroke-width="2.5" marker-end="url(#arrow)"/>

      <!-- Phase 2 -->
      <g transform="translate(330, 0)">
        <rect x="0" y="0" width="280" height="260" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
        <rect x="0" y="0" width="280" height="38" rx="10" fill="#0284c7"/>
        <text x="140" y="25" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">PHASE 2: DYNAMIC ALLOCATION</text>
        <text x="15" y="65" fill="#0284c7" font-size="12" font-weight="bold">Faculty Quota Balancing</text>
        <text x="15" y="90" fill="#475569" font-size="11">• 5 strategy algorithmic coordinator</text>
        <text x="15" y="112" fill="#475569" font-size="11">• Adaptive velocity-weighted dispatch</text>
        <text x="15" y="134" fill="#475569" font-size="11">• Subject matter expertise affinity</text>
        <text x="15" y="156" fill="#475569" font-size="11">• Urgency & SLA bottleneck alleviation</text>
        <text x="15" y="178" fill="#475569" font-size="11">• Emergency reallocation protocol</text>
        <text x="15" y="200" fill="#475569" font-size="11">• Real-time workload heatmaps</text>
        <rect x="15" y="220" width="250" height="26" rx="4" fill="#e0f2fe"/>
        <text x="140" y="238" text-anchor="middle" fill="#0284c7" font-size="11" font-weight="bold">Milestone: Zero Bottleneck Dispatch</text>
      </g>

      <!-- Arrow Phase 2 -> Phase 3 -->
      <path d="M 610 130 L 660 130" stroke="#0284c7" stroke-width="2.5" marker-end="url(#arrowBlue)"/>

      <!-- Phase 3 -->
      <g transform="translate(660, 0)">
        <rect x="0" y="0" width="280" height="260" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5" filter="url(#shadow)"/>
        <rect x="0" y="0" width="280" height="38" rx="10" fill="#7c3aed"/>
        <text x="140" y="25" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">PHASE 3: EVALUATION WORKSPACE</text>
        <text x="15" y="65" fill="#7c3aed" font-size="12" font-weight="bold">3-Zone Digital Vector Marking</text>
        <text x="15" y="90" fill="#475569" font-size="11">• Sub-150ms page raster rendering</text>
        <text x="15" y="112" fill="#475569" font-size="11">• Vector pen, highlighter, tick & cross</text>
        <text x="15" y="134" fill="#475569" font-size="11">• Question navigation thumbnail strip</text>
        <text x="15" y="156" fill="#475569" font-size="11">• Per-question 0.5-step numeric rubric</text>
        <text x="15" y="178" fill="#475569" font-size="11">• Automated mark sum (0 arithmetic err)</text>
        <text x="15" y="200" fill="#475569" font-size="11">• 800ms debounce autosave telemetry</text>
        <rect x="15" y="220" width="250" height="26" rx="4" fill="#ede9fe"/>
        <text x="140" y="238" text-anchor="middle" fill="#7c3aed" font-size="11" font-weight="bold">Milestone: 3.5× Faster Ergonomic Grading</text>
      </g>

      <!-- Arrow Phase 3 -> Phase 4 -->
      <path d="M 800 260 L 800 320 L 530 320 L 530 350" fill="none" stroke="#7c3aed" stroke-width="2.5" marker-end="url(#arrow)"/>

      <!-- Phase 4 -->
      <g transform="translate(330, 360)">
        <rect x="0" y="0" width="280" height="260" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.5" filter="url(#shadow)"/>
        <rect x="0" y="0" width="280" height="38" rx="10" fill="#d97706"/>
        <text x="140" y="25" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">PHASE 4: STATISTICAL MODERATION</text>
        <text x="15" y="65" fill="#d97706" font-size="12" font-weight="bold">Inter-Rater Variance Radar</text>
        <text x="15" y="90" fill="#475569" font-size="11">• Delta alert when |E1 - E2| > 15%</text>
        <text x="15" y="112" fill="#475569" font-size="11">• 3-Pane comparative reviewer UI</text>
        <text x="15" y="134" fill="#475569" font-size="11">• Side-by-side script & mark review</text>
        <text x="15" y="156" fill="#475569" font-size="11">• Overriding score adjustment panel</text>
        <text x="15" y="178" fill="#475569" font-size="11">• Mandatory justification audit trail</text>
        <text x="15" y="200" fill="#475569" font-size="11">• Inter-rater reliability optimization</text>
        <rect x="15" y="220" width="250" height="26" rx="4" fill="#fef3c7"/>
        <text x="140" y="238" text-anchor="middle" fill="#d97706" font-size="11" font-weight="bold">Milestone: 100% Quality Moderation</text>
      </g>

      <!-- Arrow Phase 4 -> Phase 5 -->
      <path d="M 610 490 L 660 490" stroke="#d97706" stroke-width="2.5" marker-end="url(#arrow)"/>

      <!-- Phase 5 -->
      <g transform="translate(660, 360)">
        <rect x="0" y="0" width="280" height="260" rx="10" fill="#ffffff" stroke="#059669" stroke-width="1.5" filter="url(#shadow)"/>
        <rect x="0" y="0" width="280" height="38" rx="10" fill="#059669"/>
        <text x="140" y="25" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="bold">PHASE 5: CEREMONY & PUBLISH</text>
        <text x="15" y="65" fill="#059669" font-size="12" font-weight="bold">Dual-Controller Result Release</text>
        <text x="15" y="90" fill="#475569" font-size="11">• Dual-Controller TOTP sign-off</text>
        <text x="15" y="112" fill="#475569" font-size="11">• Formal justification validation</text>
        <text x="15" y="134" fill="#475569" font-size="11">• Cryptographic vault de-anonymization</text>
        <text x="15" y="156" fill="#475569" font-size="11">• SHA-256 immutable ledger seal</text>
        <text x="15" y="178" fill="#475569" font-size="11">• Student grade publication & SIS sync</text>
        <text x="15" y="200" fill="#475569" font-size="11">• Cohort statistical analytics report</text>
        <rect x="15" y="220" width="250" height="26" rx="4" fill="#d1fae5"/>
        <text x="140" y="238" text-anchor="middle" fill="#059669" font-size="11" font-weight="bold">Milestone: Cryptographic Grade Publishing</text>
      </g>
    </g>
  </svg>
</div>

<!-- DIAGRAM 5: USE CASE DIAGRAM -->
<div class="diagram-slide" id="diag_usecase">
  <div class="diagram-title">
    <span style="background:#007367;color:white;padding:2px 8px;border-radius:4px;font-size:13px;">FIGURE 7.3</span>
    G-Eval Role-Differentiated UML Use Case Diagram
  </div>
  <div class="diagram-subtitle">Actor-to-Use-Case associations, &laquo;include&raquo; dependencies, and generalization across examination workflows</div>
  <svg viewBox="0 0 1350 720">
    <!-- Center System Boundary -->
    <rect x="230" y="20" width="890" height="675" rx="12" fill="#f8fafc" stroke="#007367" stroke-width="2"/>
    <text x="250" y="48" fill="#007367" font-size="15" font-weight="bold">G-EVAL PLATFORM BOUNDARY</text>

    <!-- LEFT ACTORS -->
    <!-- Actor 1: Exam Controller -->
    <g transform="translate(60, 90)">
      <circle cx="45" cy="22" r="16" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/>
      <line x1="45" y1="38" x2="45" y2="72" stroke="#7c3aed" stroke-width="2"/>
      <line x1="18" y1="52" x2="72" y2="52" stroke="#7c3aed" stroke-width="2"/>
      <line x1="45" y1="72" x2="22" y2="108" stroke="#7c3aed" stroke-width="2"/>
      <line x1="45" y1="72" x2="68" y2="108" stroke="#7c3aed" stroke-width="2"/>
      <text x="45" y="128" text-anchor="middle" fill="#7c3aed" font-size="12" font-weight="bold">Exam Controller</text>
      <text x="45" y="142" text-anchor="middle" fill="#64748b" font-size="10">(Administrator)</text>
    </g>

    <!-- Actor 2: Scanner Operator -->
    <g transform="translate(60, 310)">
      <circle cx="45" cy="22" r="16" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
      <line x1="45" y1="38" x2="45" y2="72" stroke="#0284c7" stroke-width="2"/>
      <line x1="18" y1="52" x2="72" y2="52" stroke="#0284c7" stroke-width="2"/>
      <line x1="45" y1="72" x2="22" y2="108" stroke="#0284c7" stroke-width="2"/>
      <line x1="45" y1="72" x2="68" y2="108" stroke="#0284c7" stroke-width="2"/>
      <text x="45" y="128" text-anchor="middle" fill="#0284c7" font-size="12" font-weight="bold">Scanner Operator</text>
    </g>

    <!-- Actor 3: Evaluation Coordinator -->
    <g transform="translate(60, 500)">
      <circle cx="45" cy="22" r="16" fill="#ffffff" stroke="#007367" stroke-width="2"/>
      <line x1="45" y1="38" x2="45" y2="72" stroke="#007367" stroke-width="2"/>
      <line x1="18" y1="52" x2="72" y2="52" stroke="#007367" stroke-width="2"/>
      <line x1="45" y1="72" x2="22" y2="108" stroke="#007367" stroke-width="2"/>
      <line x1="45" y1="72" x2="68" y2="108" stroke="#007367" stroke-width="2"/>
      <text x="45" y="128" text-anchor="middle" fill="#007367" font-size="12" font-weight="bold">Evaluation Coord.</text>
    </g>

    <!-- RIGHT ACTORS -->
    <!-- Actor 4: Faculty Evaluator -->
    <g transform="translate(1200, 130)">
      <circle cx="45" cy="22" r="16" fill="#ffffff" stroke="#007367" stroke-width="2"/>
      <line x1="45" y1="38" x2="45" y2="72" stroke="#007367" stroke-width="2"/>
      <line x1="18" y1="52" x2="72" y2="52" stroke="#007367" stroke-width="2"/>
      <line x1="45" y1="72" x2="22" y2="108" stroke="#007367" stroke-width="2"/>
      <line x1="45" y1="72" x2="68" y2="108" stroke="#007367" stroke-width="2"/>
      <text x="45" y="128" text-anchor="middle" fill="#007367" font-size="12" font-weight="bold">Faculty Evaluator</text>
    </g>

    <!-- Actor 5: Reviewer / Moderator -->
    <g transform="translate(1200, 330)">
      <circle cx="45" cy="22" r="16" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
      <line x1="45" y1="38" x2="45" y2="72" stroke="#d97706" stroke-width="2"/>
      <line x1="18" y1="52" x2="72" y2="52" stroke="#d97706" stroke-width="2"/>
      <line x1="45" y1="72" x2="22" y2="108" stroke="#d97706" stroke-width="2"/>
      <line x1="45" y1="72" x2="68" y2="108" stroke="#d97706" stroke-width="2"/>
      <text x="45" y="128" text-anchor="middle" fill="#d97706" font-size="12" font-weight="bold">Reviewer / Moderator</text>
    </g>

    <!-- Actor 6: Academic Auditor -->
    <g transform="translate(1200, 510)">
      <circle cx="45" cy="22" r="16" fill="#ffffff" stroke="#059669" stroke-width="2"/>
      <line x1="45" y1="38" x2="45" y2="72" stroke="#059669" stroke-width="2"/>
      <line x1="18" y1="52" x2="72" y2="52" stroke="#059669" stroke-width="2"/>
      <line x1="45" y1="72" x2="22" y2="108" stroke="#059669" stroke-width="2"/>
      <line x1="45" y1="72" x2="68" y2="108" stroke="#059669" stroke-width="2"/>
      <text x="45" y="128" text-anchor="middle" fill="#059669" font-size="12" font-weight="bold">Academic Auditor</text>
    </g>

    <!-- USE CASES (Left Column - Admin, Scanner, Coord) -->
    <!-- UC1: Configure Courses & Exams -->
    <g transform="translate(290, 65)">
      <ellipse cx="115" cy="24" rx="105" ry="22" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="115" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Configure Courses & Exams</text>
    </g>

    <!-- UC2: Batch Ingest Scanned Scripts -->
    <g transform="translate(290, 135)">
      <ellipse cx="115" cy="24" rx="105" ry="22" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="115" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Batch Ingest Scanned Scripts</text>
    </g>

    <!-- UC3: Detect Barcodes & Mask ID (included by UC2) -->
    <g transform="translate(290, 205)">
      <ellipse cx="115" cy="24" rx="105" ry="22" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="115" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Detect Barcode & Decouple ID</text>
    </g>

    <!-- UC4: Resolve Scan Exceptions -->
    <g transform="translate(290, 275)">
      <ellipse cx="115" cy="24" rx="105" ry="22" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="115" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Resolve Scan Exceptions</text>
    </g>

    <!-- UC5: Execute Script Allocation Heuristics -->
    <g transform="translate(290, 355)">
      <ellipse cx="115" cy="24" rx="105" ry="22" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="115" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Execute Script Allocation</text>
    </g>

    <!-- UC6: Author 25-Mark CIA Assessments -->
    <g transform="translate(290, 435)">
      <ellipse cx="115" cy="24" rx="105" ry="22" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="115" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Author 25-Mark CIA Assessments</text>
    </g>

    <!-- UC7: Perform Dual-TOTP Publication -->
    <g transform="translate(290, 515)">
      <ellipse cx="115" cy="24" rx="105" ry="22" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="115" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Perform Dual-TOTP Ceremony</text>
    </g>

    <!-- USE CASES (Right Column - Faculty, Reviewer, Auditor) -->
    <!-- UC8: Evaluate Script in 3-Zone Workspace -->
    <g transform="translate(730, 90)">
      <ellipse cx="120" cy="24" rx="110" ry="22" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="120" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Evaluate Script in 3-Zone UI</text>
    </g>

    <!-- UC9: Annotate Vector Canvas (Pen/Stamps) -->
    <g transform="translate(730, 160)">
      <ellipse cx="120" cy="24" rx="110" ry="22" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="120" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Annotate Vector Canvas</text>
    </g>

    <!-- UC10: Enter Per-Question Rubric Marks -->
    <g transform="translate(730, 230)">
      <ellipse cx="120" cy="24" rx="110" ry="22" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="120" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Enforce Rubrics & Auto-Sum</text>
    </g>

    <!-- UC11: Submit & Commit Evaluation -->
    <g transform="translate(730, 300)">
      <ellipse cx="120" cy="24" rx="110" ry="22" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="120" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Submit & Lock Script Marks</text>
    </g>

    <!-- UC12: Review Delta Alert Scripts -->
    <g transform="translate(730, 380)">
      <ellipse cx="120" cy="24" rx="110" ry="22" fill="#ffffff" stroke="#d97706" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="120" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Review Delta Alert Scripts</text>
    </g>

    <!-- UC13: Reconcile Score Variance -->
    <g transform="translate(730, 450)">
      <ellipse cx="120" cy="24" rx="110" ry="22" fill="#ffffff" stroke="#d97706" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="120" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Reconcile Score Variance</text>
    </g>

    <!-- UC14: Verify Cryptographic Audit Trail -->
    <g transform="translate(730, 530)">
      <ellipse cx="120" cy="24" rx="110" ry="22" fill="#ffffff" stroke="#059669" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="120" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Verify SHA-256 Audit Trail</text>
    </g>

    <!-- UC15: View Academic & Cohort Analytics (Center Bottom) -->
    <g transform="translate(510, 600)">
      <ellipse cx="130" cy="24" rx="120" ry="22" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <text x="130" y="28" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="bold">Publish Results & SIS Analytics</text>
    </g>

    <!-- ACTOR TO USE CASE ASSOCIATION LINES -->
    <!-- Exam Controller Lines -->
    <line x1="130" y1="125" x2="290" y2="89" stroke="#7c3aed" stroke-width="1.4"/>
    <line x1="130" y1="125" x2="290" y2="539" stroke="#7c3aed" stroke-width="1.4"/>
    <line x1="130" y1="125" x2="510" y2="618" stroke="#7c3aed" stroke-width="1.4"/>

    <!-- Scanner Operator Lines -->
    <line x1="130" y1="345" x2="290" y2="159" stroke="#0284c7" stroke-width="1.4"/>
    <line x1="130" y1="345" x2="290" y2="299" stroke="#0284c7" stroke-width="1.4"/>

    <!-- Evaluation Coordinator Lines -->
    <line x1="130" y1="535" x2="290" y2="379" stroke="#007367" stroke-width="1.4"/>
    <line x1="130" y1="535" x2="510" y2="618" stroke="#007367" stroke-width="1.4"/>

    <!-- Faculty Evaluator Lines -->
    <line x1="1200" y1="165" x2="950" y2="114" stroke="#007367" stroke-width="1.4"/>
    <line x1="1200" y1="165" x2="520" y2="459" stroke="#007367" stroke-width="1.4"/>

    <!-- Reviewer / Moderator Lines -->
    <line x1="1200" y1="365" x2="950" y2="404" stroke="#d97706" stroke-width="1.4"/>
    <line x1="1200" y1="365" x2="950" y2="474" stroke="#d97706" stroke-width="1.4"/>

    <!-- Academic Auditor Lines -->
    <line x1="1200" y1="545" x2="950" y2="554" stroke="#059669" stroke-width="1.4"/>
    <line x1="1200" y1="545" x2="770" y2="618" stroke="#059669" stroke-width="1.4"/>

    <!-- INTERNAL UML <<include>> AND <<extend>> DEPENDENCIES -->
    <!-- Batch Ingest <<include>> Detect Barcode -->
    <path d="M 405 183 L 405 205" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#arrowBlue)"/>
    <text x="445" y="198" fill="#0284c7" font-size="8.5" font-style="italic">&laquo;include&raquo;</text>

    <!-- Evaluate Script <<include>> Annotate Canvas -->
    <path d="M 850 136 L 850 160" stroke="#007367" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#arrow)"/>
    <text x="890" y="152" fill="#007367" font-size="8.5" font-style="italic">&laquo;include&raquo;</text>

    <!-- Evaluate Script <<include>> Enforce Rubric -->
    <path d="M 850 206 L 850 230" stroke="#007367" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#arrow)"/>
    <text x="890" y="222" fill="#007367" font-size="8.5" font-style="italic">&laquo;include&raquo;</text>

    <!-- Enforce Rubric <<include>> Submit Marks -->
    <path d="M 850 276 L 850 300" stroke="#007367" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#arrow)"/>
    <text x="890" y="292" fill="#007367" font-size="8.5" font-style="italic">&laquo;include&raquo;</text>

    <!-- Review Delta <<extend>> Reconcile Score -->
    <path d="M 850 426 L 850 450" stroke="#d97706" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#arrow)"/>
    <text x="890" y="442" fill="#d97706" font-size="8.5" font-style="italic">&laquo;include&raquo;</text>
  </svg>
</div>

<!-- DIAGRAM 6: CLASS DIAGRAM -->
<div class="diagram-slide" id="diag_class">
  <div class="diagram-title">
    <span style="background:#007367;color:white;padding:2px 8px;border-radius:4px;font-size:13px;">FIGURE 7.4</span>
    G-Eval Object-Oriented UML Class Diagram
  </div>
  <div class="diagram-subtitle">Domain entity models, structural relationships (composition, aggregation, inheritance), attributes, and methods</div>
  <svg viewBox="0 0 1350 720">
    <!-- Row 1: User & Examination Models -->
    <!-- Class: User (Role-Based Entity) -->
    <g transform="translate(30, 25)">
      <rect x="0" y="0" width="200" height="155" rx="4" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="26" rx="4" fill="#007367"/>
      <text x="100" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">User</text>
      <line x1="0" y1="26" x2="200" y2="26" stroke="#007367" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ username: String</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ email: String</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ role: RoleEnum</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ totp_secret: String</text>
      <line x1="0" y1="104" x2="200" y2="104" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="120" fill="#007367" font-size="9.5">+ authenticate(pw): bool</text>
      <text x="8" y="134" fill="#007367" font-size="9.5">+ verify_totp(tok): bool</text>
      <text x="8" y="148" fill="#007367" font-size="9.5">+ get_role_claims(): Dict</text>
    </g>

    <!-- Class: Examination (Parent Exam Schedule) -->
    <g transform="translate(300, 25)">
      <rect x="0" y="0" width="220" height="155" rx="4" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="220" height="26" rx="4" fill="#0284c7"/>
      <text x="110" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">Examination</text>
      <line x1="0" y1="26" x2="220" y2="26" stroke="#0284c7" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ exam_code: String</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ title: String</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ exam_type: CIA_25 | EXT_75</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ max_marks: float = 25.0</text>
      <line x1="0" y1="104" x2="220" y2="104" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="120" fill="#0284c7" font-size="9.5">+ configure_rubric(): void</text>
      <text x="8" y="134" fill="#0284c7" font-size="9.5">+ validate_25m_balance(): bool</text>
      <text x="8" y="148" fill="#0284c7" font-size="9.5">+ lock_exam_state(): void</text>
    </g>

    <!-- Class: QuestionPaper & Question (Composition) -->
    <g transform="translate(590, 25)">
      <rect x="0" y="0" width="200" height="155" rx="4" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="26" rx="4" fill="#0284c7"/>
      <text x="100" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">Question</text>
      <line x1="0" y1="26" x2="200" y2="26" stroke="#0284c7" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ q_number: String</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ max_marks: float</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ co_mapping: CO1..CO5</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ blooms_level: BloomEnum</text>
      <line x1="0" y1="104" x2="200" y2="104" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="120" fill="#0284c7" font-size="9.5">+ validate_marks(m): bool</text>
      <text x="8" y="134" fill="#0284c7" font-size="9.5">+ get_co_tag(): String</text>
      <text x="8" y="148" fill="#0284c7" font-size="9.5">+ get_stepper_bounds(): Tuple</text>
    </g>

    <!-- Class: ProtectedScriptMapping (AES Vault Entity) -->
    <g transform="translate(860, 25)">
      <rect x="0" y="0" width="230" height="155" rx="4" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="230" height="26" rx="4" fill="#7c3aed"/>
      <text x="115" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">ProtectedScriptMapping</text>
      <line x1="0" y1="26" x2="230" y2="26" stroke="#7c3aed" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ opaque_token: String [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ enc_roll_number: BLOB</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ gcm_nonce: BLOB (96-bit)</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ gcm_auth_tag: BLOB (128-bit)</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ is_unmasked: bool = False</text>
      <line x1="0" y1="104" x2="230" y2="104" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="120" fill="#7c3aed" font-size="9.5">+ encrypt(roll, k): void</text>
      <text x="8" y="134" fill="#7c3aed" font-size="9.5">+ unmask(totp1, totp2): str</text>
      <text x="8" y="148" fill="#7c3aed" font-size="9.5">+ verify_integrity(): bool</text>
    </g>

    <!-- Class: Script (Digital Answer Booklet) -->
    <g transform="translate(1120, 25)">
      <rect x="0" y="0" width="200" height="155" rx="4" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="26" rx="4" fill="#007367"/>
      <text x="100" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">Script</text>
      <line x1="0" y1="26" x2="200" y2="26" stroke="#007367" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ opaque_token: String [FK]</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ pdf_storage_path: String</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ page_count: int</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ status: EvalStatusEnum</text>
      <line x1="0" y1="104" x2="200" y2="104" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="120" fill="#007367" font-size="9.5">+ suppress_cover_pages(): void</text>
      <text x="8" y="134" fill="#007367" font-size="9.5">+ get_page_raster(pg): Stream</text>
      <text x="8" y="148" fill="#007367" font-size="9.5">+ mark_completed(): void</text>
    </g>

    <!-- Row 2: Evaluation, Annotation & Moderation Models -->
    <!-- Class: EvaluationSchedule (Dynamic Allocation Entity) -->
    <g transform="translate(140, 260)">
      <rect x="0" y="0" width="220" height="165" rx="4" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="220" height="26" rx="4" fill="#0284c7"/>
      <text x="110" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">EvaluationSchedule</text>
      <line x1="0" y1="26" x2="220" y2="26" stroke="#0284c7" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ script_id: int [FK]</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ evaluator_id: int [FK]</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ assigned_at: DateTime</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ sla_deadline: DateTime</text>
      <text x="8" y="112" fill="#1e293b" font-size="9.5">+ allocation_strategy: String</text>
      <line x1="0" y1="118" x2="220" y2="118" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="132" fill="#0284c7" font-size="9.5">+ compute_velocity_weight(): float</text>
      <text x="8" y="146" fill="#0284c7" font-size="9.5">+ check_sla_breach(): bool</text>
      <text x="8" y="160" fill="#0284c7" font-size="9.5">+ trigger_recall(): void</text>
    </g>

    <!-- Class: Evaluation (Evaluation Event) -->
    <g transform="translate(430, 260)">
      <rect x="0" y="0" width="220" height="165" rx="4" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="220" height="26" rx="4" fill="#007367"/>
      <text x="110" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">Evaluation</text>
      <line x1="0" y1="26" x2="220" y2="26" stroke="#007367" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ script_id: int [FK]</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ evaluator_id: int [FK]</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ total_score: float</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ is_locked: bool = False</text>
      <text x="8" y="112" fill="#1e293b" font-size="9.5">+ evaluation_round: E1 | E2</text>
      <line x1="0" y1="118" x2="220" y2="118" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="132" fill="#007367" font-size="9.5">+ sum_question_marks(): float</text>
      <text x="8" y="146" fill="#007367" font-size="9.5">+ commit_evaluation(): void</text>
      <text x="8" y="160" fill="#007367" font-size="9.5">+ generate_audit_record(): Dict</text>
    </g>

    <!-- Class: EvaluationMark & Annotation (Child of Evaluation) -->
    <g transform="translate(710, 260)">
      <rect x="0" y="0" width="220" height="165" rx="4" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="220" height="26" rx="4" fill="#007367"/>
      <text x="110" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">EvaluationMark</text>
      <line x1="0" y1="26" x2="220" y2="26" stroke="#007367" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ evaluation_id: int [FK]</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ question_id: int [FK]</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ awarded_marks: float</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ comment_chip: String</text>
      <text x="8" y="112" fill="#1e293b" font-size="9.5">+ updated_at: DateTime</text>
      <line x1="0" y1="118" x2="220" y2="118" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="132" fill="#007367" font-size="9.5">+ validate_bounds(ceil): bool</text>
      <text x="8" y="146" fill="#007367" font-size="9.5">+ step_increment(0.5): void</text>
      <text x="8" y="160" fill="#007367" font-size="9.5">+ serialize_vector(): JSON</text>
    </g>

    <!-- Class: ReviewItem (Moderation Engine Entity) -->
    <g transform="translate(990, 260)">
      <rect x="0" y="0" width="230" height="165" rx="4" fill="#ffffff" stroke="#d97706" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="230" height="26" rx="4" fill="#d97706"/>
      <text x="115" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">ReviewItem</text>
      <line x1="0" y1="26" x2="230" y2="26" stroke="#d97706" stroke-width="1.5"/>
      <text x="8" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK]</text>
      <text x="8" y="56" fill="#1e293b" font-size="9.5">+ script_id: int [FK]</text>
      <text x="8" y="70" fill="#1e293b" font-size="9.5">+ score_e1: float</text>
      <text x="8" y="84" fill="#1e293b" font-size="9.5">+ score_e2: float</text>
      <text x="8" y="98" fill="#1e293b" font-size="9.5">+ variance_pct: float</text>
      <text x="8" y="112" fill="#1e293b" font-size="9.5">+ reconciled_score: float</text>
      <line x1="0" y1="118" x2="230" y2="118" stroke="#cbd5e1" stroke-width="1"/>
      <text x="8" y="132" fill="#d97706" font-size="9.5">+ compute_delta(e1, e2): float</text>
      <text x="8" y="146" fill="#d97706" font-size="9.5">+ submit_arbitration(sc, r): void</text>
      <text x="8" y="160" fill="#d97706" font-size="9.5">+ lock_reconciled_grade(): void</text>
    </g>

    <!-- Row 3: AuditLog Class (Chained Cryptographic Entity) -->
    <g transform="translate(480, 480)">
      <rect x="0" y="0" width="380" height="150" rx="4" fill="#ffffff" stroke="#059669" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="380" height="26" rx="4" fill="#059669"/>
      <text x="190" y="18" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold">AuditLog</text>
      <line x1="0" y1="26" x2="380" y2="26" stroke="#059669" stroke-width="1.5"/>
      <text x="10" y="42" fill="#1e293b" font-size="9.5">+ id: int [PK] | timestamp: DateTime | actor_id: int [FK]</text>
      <text x="10" y="58" fill="#1e293b" font-size="9.5">+ event_type: COMMIT | LOCK | ARBITRATE | UNMASK</text>
      <text x="10" y="74" fill="#1e293b" font-size="9.5">+ prev_hash: CHAR(64) | current_hash: CHAR(64)</text>
      <text x="10" y="90" fill="#1e293b" font-size="9.5">+ payload_json: String (Event metadata)</text>
      <line x1="0" y1="98" x2="380" y2="98" stroke="#cbd5e1" stroke-width="1"/>
      <text x="10" y="114" fill="#059669" font-size="9.5">+ compute_sha256(prev, event, actor, t): CHAR(64)</text>
      <text x="10" y="130" fill="#059669" font-size="9.5">+ verify_chain_integrity(): bool</text>
      <text x="10" y="144" fill="#059669" font-size="9.5">+ export_forensic_report(): JSON</text>
    </g>

    <!-- RELATIONSHIP LINES -->
    <!-- User to Examination (1 to *) -->
    <line x1="230" y1="90" x2="300" y2="90" stroke="#007367" stroke-width="1.5"/>
    <text x="240" y="83" fill="#007367" font-size="9">1</text>
    <text x="288" y="83" fill="#007367" font-size="9">1..*</text>

    <!-- Examination to Question (Composition: diamond at Examination) -->
    <line x1="520" y1="90" x2="590" y2="90" stroke="#0284c7" stroke-width="1.5"/>
    <polygon points="520,90 528,85 536,90 528,95" fill="#0284c7" stroke="#0284c7"/>
    <text x="540" y="83" fill="#0284c7" font-size="9">1</text>
    <text x="575" y="83" fill="#0284c7" font-size="9">1..*</text>

    <!-- ProtectedScriptMapping to Script (1 to 1) -->
    <line x1="1090" y1="90" x2="1120" y2="90" stroke="#7c3aed" stroke-width="1.5"/>
    <text x="1094" y="83" fill="#7c3aed" font-size="9">1</text>
    <text x="1108" y="83" fill="#7c3aed" font-size="9">1</text>

    <!-- Script to EvaluationSchedule (1 to *) -->
    <path d="M 1220 180 L 1220 220 L 250 220 L 250 260" fill="none" stroke="#0284c7" stroke-width="1.5"/>
    <text x="1225" y="200" fill="#0284c7" font-size="9">1</text>
    <text x="255" y="248" fill="#0284c7" font-size="9">1..*</text>

    <!-- EvaluationSchedule to Evaluation (1 to 1) -->
    <line x1="360" y1="340" x2="430" y2="340" stroke="#007367" stroke-width="1.5"/>
    <text x="368" y="333" fill="#007367" font-size="9">1</text>
    <text x="418" y="333" fill="#007367" font-size="9">1</text>

    <!-- Evaluation to EvaluationMark (Composition: diamond at Evaluation) -->
    <line x1="650" y1="340" x2="710" y2="340" stroke="#007367" stroke-width="1.5"/>
    <polygon points="650,340 658,335 666,340 658,345" fill="#007367" stroke="#007367"/>
    <text x="670" y="333" fill="#007367" font-size="9">1</text>
    <text x="698" y="333" fill="#007367" font-size="9">1..*</text>

    <!-- Evaluation to ReviewItem (Dependency / Association) -->
    <line x1="650" y1="380" x2="990" y2="380" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4,3"/>
    <text x="780" y="373" fill="#d97706" font-size="9.5" font-style="italic">&laquo;triggers on |&Delta;| &gt; 15%&raquo;</text>

    <!-- Evaluation to AuditLog (Chained Dependency) -->
    <path d="M 540 425 L 540 480" fill="none" stroke="#059669" stroke-width="1.5"/>
    <polygon points="540,425 545,433 540,441 535,433" fill="#059669" stroke="#059669"/>
    <text x="550" y="460" fill="#059669" font-size="9">1..*</text>
  </svg>
</div>
<!-- DIAGRAM 6: DATABASE ER SCHEMA -->
<div class="diagram-slide" id="diag_er">
  <div class="diagram-title">
    <span style="background:#007367;color:white;padding:2px 8px;border-radius:4px;font-size:13px;">FIGURE 7.4</span>
    G-Eval Relational & Cryptographic Entity-Relationship (ER) Schema
  </div>
  <div class="diagram-subtitle">Comprehensive relational entities, AES-256 encrypted fields, audit logs, and rubric tables</div>
  <svg viewBox="0 0 1350 720">
    <!-- Entity 1: Course -->
    <g transform="translate(30, 40)">
      <rect x="0" y="0" width="180" height="130" rx="6" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="180" height="28" rx="6" fill="#007367"/>
      <text x="90" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">COURSES</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">course_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">course_code (VARCHAR)</text>
      <text x="10" y="88" fill="#475569" font-size="10">course_title (TEXT)</text>
      <text x="10" y="108" fill="#475569" font-size="10">department_id (FK)</text>
    </g>

    <!-- Entity 2: Examination -->
    <g transform="translate(260, 40)">
      <rect x="0" y="0" width="200" height="150" rx="6" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="28" rx="6" fill="#007367"/>
      <text x="100" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">EXAMINATIONS</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">exam_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">course_id (FK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">exam_name (VARCHAR)</text>
      <text x="10" y="108" fill="#475569" font-size="10">exam_date (TIMESTAMP)</text>
      <text x="10" y="128" fill="#475569" font-size="10">total_marks (DECIMAL)</text>
    </g>

    <!-- Entity 3: Identity Vault -->
    <g transform="translate(510, 40)">
      <rect x="0" y="0" width="230" height="180" rx="6" fill="#ffffff" stroke="#7c3aed" stroke-width="1.8" filter="url(#shadow)"/>
      <rect x="0" y="0" width="230" height="28" rx="6" fill="#7c3aed"/>
      <text x="115" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">STUDENT_VAULT (ENCRYPTED)</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">vault_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#6d28d9" font-size="10" font-weight="bold">🔒 enc_roll_number (BLOB)</text>
      <text x="10" y="88" fill="#6d28d9" font-size="10" font-weight="bold">🔒 enc_barcode (BLOB)</text>
      <text x="10" y="108" fill="#6d28d9" font-size="10">gcm_auth_tag (BLOB 128-bit)</text>
      <text x="10" y="128" fill="#6d28d9" font-size="10">gcm_nonce_iv (BLOB 96-bit)</text>
      <text x="10" y="148" fill="#007367" font-size="10" font-weight="bold">🔑 opaque_token (VARCHAR)</text>
      <text x="10" y="168" fill="#475569" font-size="10">is_unmasked (BOOLEAN)</text>
    </g>

    <!-- Entity 4: Script -->
    <g transform="translate(790, 40)">
      <rect x="0" y="0" width="210" height="180" rx="6" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="210" height="28" rx="6" fill="#007367"/>
      <text x="105" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">SCRIPTS</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">script_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#007367" font-size="10" font-weight="bold">opaque_token (VARCHAR UK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">exam_id (FK)</text>
      <text x="10" y="108" fill="#475569" font-size="10">pdf_storage_path (TEXT)</text>
      <text x="10" y="128" fill="#475569" font-size="10">page_count (INT)</text>
      <text x="10" y="148" fill="#475569" font-size="10">evaluation_status (ENUM)</text>
      <text x="10" y="168" fill="#475569" font-size="10">final_score (DECIMAL)</text>
    </g>

    <!-- Entity 5: Evaluator User -->
    <g transform="translate(1050, 40)">
      <rect x="0" y="0" width="200" height="160" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="28" rx="6" fill="#0284c7"/>
      <text x="100" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">USERS / EVALUATORS</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">user_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">full_name (VARCHAR)</text>
      <text x="10" y="88" fill="#475569" font-size="10">email (VARCHAR UK)</text>
      <text x="10" y="108" fill="#475569" font-size="10">role (ENUM: Admin/Fac/Rev)</text>
      <text x="10" y="128" fill="#475569" font-size="10">grading_velocity_avg (FLOAT)</text>
      <text x="10" y="148" fill="#475569" font-size="10">totp_secret_hash (TEXT)</text>
    </g>

    <!-- Entity 6: Allocation -->
    <g transform="translate(930, 270)">
      <rect x="0" y="0" width="200" height="150" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="200" height="28" rx="6" fill="#0284c7"/>
      <text x="100" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">ALLOCATIONS</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">allocation_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">script_id (FK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">evaluator_id (FK)</text>
      <text x="10" y="108" fill="#475569" font-size="10">allocation_strategy (ENUM)</text>
      <text x="10" y="128" fill="#475569" font-size="10">allocated_at (TIMESTAMP)</text>
      <text x="10" y="148" fill="#475569" font-size="10">sla_deadline (TIMESTAMP)</text>
    </g>

    <!-- Entity 7: Rubrics -->
    <g transform="translate(60, 270)">
      <rect x="0" y="0" width="220" height="160" rx="6" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="220" height="28" rx="6" fill="#007367"/>
      <text x="110" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">EXAM_RUBRICS</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">rubric_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">exam_id (FK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">question_number (INT)</text>
      <text x="10" y="108" fill="#475569" font-size="10">sub_part (VARCHAR: a/b/c)</text>
      <text x="10" y="128" fill="#475569" font-size="10">max_marks (DECIMAL)</text>
      <text x="10" y="148" fill="#475569" font-size="10">co_mapping (VARCHAR: CO1-4)</text>
    </g>

    <!-- Entity 8: Score Details -->
    <g transform="translate(360, 270)">
      <rect x="0" y="0" width="220" height="170" rx="6" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="220" height="28" rx="6" fill="#007367"/>
      <text x="110" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">EVALUATION_SCORES</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">score_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">script_id (FK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">rubric_id (FK)</text>
      <text x="10" y="108" fill="#475569" font-size="10">evaluator_id (FK)</text>
      <text x="10" y="128" fill="#007367" font-size="10" font-weight="bold">awarded_marks (DECIMAL)</text>
      <text x="10" y="148" fill="#475569" font-size="10">comment_chip (TEXT)</text>
      <text x="10" y="168" fill="#475569" font-size="10">is_locked (BOOLEAN)</text>
    </g>

    <!-- Entity 9: Canvas Vector Annotations -->
    <g transform="translate(650, 270)">
      <rect x="0" y="0" width="220" height="160" rx="6" fill="#ffffff" stroke="#007367" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="220" height="28" rx="6" fill="#007367"/>
      <text x="110" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">CANVAS_ANNOTATIONS</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">annotation_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">script_id (FK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">page_index (INT)</text>
      <text x="10" y="108" fill="#475569" font-size="10">vector_layer_json (JSON)</text>
      <text x="10" y="128" fill="#475569" font-size="10">tool_used (Pen/Tick/Cross)</text>
      <text x="10" y="148" fill="#475569" font-size="10">updated_at (TIMESTAMP)</text>
    </g>

    <!-- Entity 10: Moderation Cases -->
    <g transform="translate(200, 490)">
      <rect x="0" y="0" width="230" height="170" rx="6" fill="#ffffff" stroke="#d97706" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="230" height="28" rx="6" fill="#d97706"/>
      <text x="115" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">MODERATION_CASES</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">case_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">script_id (FK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">score_e1 (DECIMAL), score_e2 (DEC)</text>
      <text x="10" y="108" fill="#d97706" font-size="10" font-weight="bold">variance_delta_pct (FLOAT)</text>
      <text x="10" y="128" fill="#475569" font-size="10">moderator_id (FK)</text>
      <text x="10" y="148" fill="#0f172a" font-size="10" font-weight="bold">reconciled_score (DECIMAL)</text>
      <text x="10" y="168" fill="#475569" font-size="10">justification_text (TEXT)</text>
    </g>

    <!-- Entity 11: Audit Seals -->
    <g transform="translate(560, 490)">
      <rect x="0" y="0" width="270" height="180" rx="6" fill="#ffffff" stroke="#059669" stroke-width="1.8" filter="url(#shadow)"/>
      <rect x="0" y="0" width="270" height="28" rx="6" fill="#059669"/>
      <text x="135" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">AUDIT_LEDGER_CHAIN</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">entry_id</tspan> (PK BIGINT)</text>
      <text x="10" y="68" fill="#475569" font-size="10">event_type (COMMIT/LOCK/REVISE)</text>
      <text x="10" y="88" fill="#475569" font-size="10">actor_user_id (FK)</text>
      <text x="10" y="108" fill="#475569" font-size="10">target_script_id (FK)</text>
      <text x="10" y="128" fill="#059669" font-size="10" font-weight="bold">🔗 prev_hash (CHAR(64))</text>
      <text x="10" y="148" fill="#059669" font-size="10" font-weight="bold">🔒 curr_hash (CHAR(64))</text>
      <text x="10" y="168" fill="#475569" font-size="10">timestamp (UTC MICROSEC)</text>
    </g>

    <!-- Entity 12: Ceremony Sign-Offs -->
    <g transform="translate(900, 490)">
      <rect x="0" y="0" width="260" height="170" rx="6" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="0" y="0" width="260" height="28" rx="6" fill="#7c3aed"/>
      <text x="130" y="19" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">CEREMONY_LOGS</text>
      <text x="10" y="48" fill="#0f172a" font-size="10">🔑 <tspan font-weight="bold">ceremony_id</tspan> (PK)</text>
      <text x="10" y="68" fill="#475569" font-size="10">exam_id (FK)</text>
      <text x="10" y="88" fill="#475569" font-size="10">controller1_id (FK), totp_status</text>
      <text x="10" y="108" fill="#475569" font-size="10">controller2_id (FK), totp_status</text>
      <text x="10" y="128" fill="#475569" font-size="10">reason_justification (TEXT)</text>
      <text x="10" y="148" fill="#475569" font-size="10">ceremony_timestamp (TIMESTAMP)</text>
      <text x="10" y="168" fill="#7c3aed" font-size="10" font-weight="bold">unmask_status (COMPLETED)</text>
    </g>

    <!-- RELATIONSHIP LINES -->
    <line x1="210" y1="100" x2="260" y2="100" stroke="#007367" stroke-width="1.5"/>
    <line x1="460" y1="100" x2="510" y2="100" stroke="#007367" stroke-width="1.5"/>
    <line x1="740" y1="100" x2="790" y2="100" stroke="#7c3aed" stroke-width="1.5"/>
    <line x1="1000" y1="100" x2="1050" y2="100" stroke="#0284c7" stroke-width="1.5"/>

    <line x1="890" y1="220" x2="890" y2="245" stroke="#007367" stroke-width="1.5"/>
    <line x1="890" y1="245" x2="1030" y2="245" stroke="#007367" stroke-width="1.5"/>
    <line x1="1030" y1="245" x2="1030" y2="270" stroke="#007367" stroke-width="1.5"/>

    <line x1="890" y1="245" x2="470" y2="245" stroke="#007367" stroke-width="1.5"/>
    <line x1="470" y1="245" x2="470" y2="270" stroke="#007367" stroke-width="1.5"/>

    <line x1="890" y1="245" x2="760" y2="245" stroke="#007367" stroke-width="1.5"/>
    <line x1="760" y1="245" x2="760" y2="270" stroke="#007367" stroke-width="1.5"/>

    <line x1="470" y1="440" x2="470" y2="465" stroke="#d97706" stroke-width="1.5"/>
    <line x1="470" y1="465" x2="315" y2="465" stroke="#d97706" stroke-width="1.5"/>
    <line x1="315" y1="465" x2="315" y2="490" stroke="#d97706" stroke-width="1.5"/>

    <line x1="470" y1="465" x2="695" y2="465" stroke="#059669" stroke-width="1.5"/>
    <line x1="695" y1="465" x2="695" y2="490" stroke="#059669" stroke-width="1.5"/>
  </svg>
</div>

</body>
</html>
"""

with open(HTML_FILE, "w", encoding="utf-8") as f:
    f.write(html_code)

print(f"Generated HTML at {HTML_FILE}")

# Render to PDF using Chrome or Edge
browser = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
if not os.path.exists(browser):
    browser = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

pdf_path = OUTPUT_DIR / "diagrams.pdf"
cmd = [
    browser,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    f"--print-to-pdf={pdf_path}",
    str(HTML_FILE)
]
subprocess.run(cmd, check=True)
print(f"Rendered diagrams PDF at {pdf_path}")

# Extract each page to tightly-cropped PNG
doc = fitz.open(pdf_path)
names = [
    'diagram_system_architecture.png',
    'diagram_proposed_methodology.png',
    'diagram_dfd_level1.png',
    'diagram_workflow.png',
    'diagram_use_case.png',
    'diagram_class_model.png',
    'diagram_er_schema.png'
]

dest_dirs = [
    OUTPUT_DIR,
    TEMPLATE_IMG_DIR,
    Path(r"c:\Users\LENOVO\Downloads\Capstone_Project\images")
]
opt_dir = Path(r"c:\Users\LENOVO\Downloads\Capstone_Project\images_optimized")
opt_dir.mkdir(parents=True, exist_ok=True)
for d in dest_dirs:
    d.mkdir(parents=True, exist_ok=True)

from PIL import Image

for i, page in enumerate(doc):
    pix = page.get_pixmap(dpi=400)
    name = names[i]
    for d in dest_dirs:
        target = d / name
        pix.save(target)
    
    # Save optimized 2400px wide image for presentation & report to prevent lag
    full_target = OUTPUT_DIR / name
    with Image.open(full_target) as im:
        target_w = 2400
        target_h = int(im.height * (target_w / im.width))
        im_opt = im.resize((target_w, target_h), Image.Resampling.LANCZOS)
        im_opt.save(opt_dir / name, optimize=True)
    print(f"Saved {name} ({pix.width}x{pix.height}) and optimized version to target directories")
