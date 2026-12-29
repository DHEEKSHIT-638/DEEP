"""
G-Eval — Digital Examination Evaluation Platform (GITAM)
Master Architectural Flowcharts & Complete Engineering Guide PDF Generator

Generates a publication-grade, visually stunning executive PDF document
incorporating the GITAM emblem, rich graphical flowcharts, pin-to-pin
explanatory notes, and the complete 65-file responsibility matrix.
"""

import os
import sys
import base64
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent

def get_base64_logo():
    logo_file = ROOT_DIR / "gitam_logo.png"
    if logo_file.exists():
        with open(logo_file, "rb") as f:
            return base64.b64encode(f.read()).decode("utf-8")
    return ""

def main():
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
            sys.stderr.reconfigure(encoding="utf-8")
        except Exception:
            pass

    print("=" * 72)
    print("  G-EVAL (GITAM) -- High-Fidelity Architecture PDF Generator")
    print("=" * 72)

    logo_b64 = get_base64_logo()
    logo_img_tag = f'<img src="data:image/png;base64,{logo_b64}" alt="GITAM Logo" class="brand-logo" />' if logo_b64 else '<div class="brand-fallback">GITAM</div>'

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>G-Eval — Master Architecture & Flowchart Guide (GITAM)</title>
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
      content: "G-Eval (GITAM) — Digital Examination Evaluation Platform | Academic Defense Specification";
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
    color: #0f172a;
    background: #ffffff;
    font-size: 8.5pt;
    line-height: 1.42;
  }}

  .page-break {{
    page-break-before: always;
  }}

  /* Header Cover Banner */
  .doc-header {{
    border-bottom: 2.5px solid #1e3a8a;
    padding-bottom: 12px;
    margin-bottom: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }}

  .brand-logo {{
    height: 48px;
    object-fit: contain;
  }}

  .brand-fallback {{
    font-size: 20pt;
    font-weight: 800;
    color: #1e3a8a;
    letter-spacing: 0.05em;
  }}

  .doc-title-group {{
    text-align: right;
  }}

  .doc-title {{
    font-size: 14pt;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.02em;
    text-transform: uppercase;
  }}

  .doc-subtitle {{
    font-size: 9pt;
    color: #1e3a8a;
    font-weight: 600;
    margin-top: 2px;
  }}

  .doc-meta-badge {{
    display: inline-block;
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    padding: 2px 8px;
    font-size: 7.5pt;
    color: #475569;
    font-family: Consolas, monospace;
    margin-top: 4px;
  }}

  /* Section Headings */
  h2.sec-heading {{
    font-size: 11pt;
    font-weight: 700;
    color: #1e3a8a;
    border-left: 4px solid #2563eb;
    padding-left: 8px;
    margin-top: 14px;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }}

  h3.sub-heading {{
    font-size: 9.5pt;
    font-weight: 700;
    color: #334155;
    margin-top: 10px;
    margin-bottom: 6px;
  }}

  p.sec-desc {{
    font-size: 8.5pt;
    color: #475569;
    margin-bottom: 10px;
  }}

  /* Visual Flowchart Containers */
  .flowchart-wrapper {{
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 12px;
    margin-bottom: 12px;
  }}

  .fc-grid-2 {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 8px;
  }}

  .fc-grid-3 {{
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 8px;
    margin-bottom: 8px;
  }}

  .fc-card {{
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 8px 10px;
    position: relative;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  }}

  .fc-card.primary {{
    border-top: 3px solid #2563eb;
  }}

  .fc-card.emerald {{
    border-top: 3px solid #059669;
  }}

  .fc-card.amber {{
    border-top: 3px solid #d97706;
  }}

  .fc-card.indigo {{
    border-top: 3px solid #6366f1;
  }}

  .fc-card.rose {{
    border-top: 3px solid #e11d48;
  }}

  .fc-card.slate {{
    border-top: 3px solid #475569;
  }}

  .fc-header {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 4px;
  }}

  .fc-step {{
    font-size: 7pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #64748b;
  }}

  .fc-badge {{
    font-family: Consolas, monospace;
    font-size: 6.5pt;
    padding: 1px 5px;
    border-radius: 3px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    color: #334155;
  }}

  .fc-badge.blue {{ background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }}
  .fc-badge.green {{ background: #f0fdf4; border-color: #bbf7d0; color: #15803d; }}
  .fc-badge.amber {{ background: #fffbeb; border-color: #fde68a; color: #b45309; }}
  .fc-badge.purple {{ background: #faf5ff; border-color: #e9d5ff; color: #6b21a8; }}

  .fc-title {{
    font-size: 8.5pt;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 3px;
  }}

  .fc-body {{
    font-size: 7.5pt;
    color: #475569;
    line-height: 1.35;
  }}

  .fc-connector {{
    text-align: center;
    color: #64748b;
    font-size: 8pt;
    font-weight: 700;
    margin: 4px 0;
  }}

  /* Explanatory Notes Callout */
  .notes-box {{
    background: #ffffff;
    border-left: 3.5px solid #2563eb;
    border-right: 1px solid #e2e8f0;
    border-top: 1px solid #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
    border-radius: 0 6px 6px 0;
    padding: 8px 12px;
    margin-top: 8px;
    margin-bottom: 12px;
  }}

  .notes-title {{
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: #1e3a8a;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 6px;
  }}

  .notes-content {{
    font-size: 8pt;
    color: #334155;
    line-height: 1.4;
  }}

  .notes-content ul {{
    margin-left: 14px;
    margin-top: 3px;
  }}

  .notes-content li {{
    margin-bottom: 3px;
  }}

  .speaker-box {{
    background: #fdf4ff;
    border: 1px solid #f0abfc;
    border-radius: 6px;
    padding: 6px 10px;
    margin-top: 6px;
    font-size: 7.5pt;
    color: #701a75;
    line-height: 1.35;
  }}

  .speaker-box strong {{
    color: #581c87;
  }}

  /* Inventory Tables */
  table.matrix-table {{
    width: 100%;
    border-collapse: collapse;
    margin-top: 6px;
    margin-bottom: 12px;
    font-size: 7.5pt;
  }}

  table.matrix-table th {{
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    padding: 4px 6px;
    text-align: left;
    font-weight: 700;
    color: #334155;
    text-transform: uppercase;
    font-size: 7pt;
  }}

  table.matrix-table td {{
    border: 1px solid #e2e8f0;
    padding: 4px 6px;
    vertical-align: top;
    line-height: 1.3;
  }}

  table.matrix-table tr:nth-child(even) {{
    background: #fcfdfe;
  }}

  .file-name {{
    font-family: Consolas, monospace;
    font-weight: 700;
    color: #1d4ed8;
    white-space: nowrap;
  }}

  /* Mini Pipeline Ribbon */
  .ribbon {{
    display: flex;
    gap: 4px;
    margin: 8px 0;
  }}

  .ribbon-item {{
    flex: 1;
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    padding: 6px 4px;
    text-align: center;
  }}

  .ribbon-item.active {{
    background: #eff6ff;
    border-color: #3b82f6;
  }}

  .ribbon-title {{
    font-size: 7pt;
    font-weight: 700;
    color: #1e3a8a;
  }}

  .ribbon-sub {{
    font-size: 6pt;
    color: #64748b;
    margin-top: 1px;
  }}
</style>
</head>
<body>

  <!-- ==================== PAGE 1: COVER & BOOT ORCHESTRATION ==================== -->
  <header class="doc-header">
    <div>{logo_img_tag}</div>
    <div class="doc-title-group">
      <div class="doc-title">G-Eval — Digital Examination Evaluation Platform</div>
      <div class="doc-subtitle">Master Architecture & Complete Flowchart Specification</div>
      <div class="doc-meta-badge">GITAM DEEMED TO BE UNIVERSITY · B.TECH CSE CAPSTONE · AY 2025–26</div>
    </div>
  </header>

  <h2 class="sec-heading">1. System Boot & Runtime Orchestration Architecture</h2>
  <p class="sec-desc">
    G-Eval supports dual-mode execution: an <strong>Enterprise Apache Tomcat 11 Gateway</strong> mode (production standard on ports 8080/8005) and a <strong>Vite Rapid Development</strong> mode (ports 5173/8000). Socket cleanup routines guarantee zero port collision errors.
  </p>

  <div class="flowchart-wrapper">
    <div class="fc-grid-2">
      <div class="fc-card primary">
        <div class="fc-header">
          <span class="fc-step">Mode A: Enterprise Tomcat Mode (Default)</span>
          <span class="fc-badge blue">Port 8080 &middot; Port 8005</span>
        </div>
        <div class="fc-title">run_tomcat.py / VS Code (F5)</div>
        <div class="fc-body">
          1. <strong>free_port()</strong> scans TCP table, cleanly kills lingering PIDs on 8005 &amp; 8080.<br>
          2. Spawns <code>uvicorn backend.app.main:app --port 8005</code>.<br>
          3. Spawns <code>catalina.bat run</code> for Apache Tomcat 11.<br>
          4. Tomcat serves <code>webapps/ROOT.war</code> and reverse-proxies API calls to port 8005.<br>
          5. Browser opens <code>http://localhost:8080/</code> automatically.
        </div>
      </div>

      <div class="fc-card slate">
        <div class="fc-header">
          <span class="fc-step">Mode B: Rapid Frontend Dev Mode</span>
          <span class="fc-badge">Port 5173 &middot; Port 8000</span>
        </div>
        <div class="fc-title">run.py / run.bat</div>
        <div class="fc-body">
          1. <strong>free_port()</strong> clears ports 8000 &amp; 5173.<br>
          2. Spawns <code>uvicorn backend.app.main:app --port 8000</code>.<br>
          3. Spawns Vite development server: <code>npm run dev</code>.<br>
          4. Direct REST connectivity to FastAPI with hot-reloading active.<br>
          5. Browser opens <code>http://localhost:5173/</code> automatically.
        </div>
      </div>
    </div>

    <div class="fc-connector">&darr; Shared Core Application Initialization &darr;</div>

    <div class="fc-card emerald">
      <div class="fc-header">
        <span class="fc-step">Backend Core Nervous System</span>
        <span class="fc-badge green">backend/app/main.py</span>
      </div>
      <div class="fc-title">FastAPI Application Lifecycle &amp; Persistence Boot</div>
      <div class="fc-body">
        &bull; <strong>config.py</strong>: Loads environmental secrets, JWT keys, and AES vault keys.<br>
        &bull; <strong>database.py</strong>: Initializes SQLAlchemy engine with SQLite Write-Ahead Logging (WAL) concurrency.<br>
        &bull; <strong>models/__init__.py</strong>: Registers all 17 database entities; invokes <code>Base.metadata.create_all()</code>.<br>
        &bull; <strong>CORSMiddleware</strong>: Injects cross-origin security headers.<br>
        &bull; <strong>Domain Routers</strong>: Mounts 11 modular routers under <code>/api/v1</code> namespace.
      </div>
    </div>
  </div>

  <div class="notes-box">
    <div class="notes-title">&bull; Pin-to-Pin Explanatory Notes: Flowchart 1</div>
    <div class="notes-content">
      <ul>
        <li><strong>Single-Click Initiation</strong>: The user presses <code>F5</code> in VS Code (configured in <code>.vscode/launch.json</code>) or double-clicks <code>run_tomcat.bat</code>. No terminal commands are required.</li>
        <li><strong>Socket Resilience</strong>: The custom <code>free_port()</code> routine prevents <code>[WinError 10048]</code> by proactively clearing ports before Uvicorn binds.</li>
        <li><strong>Direct Link to main.py</strong>: <code>run_tomcat.py</code> directly passes <code>"backend.app.main:app"</code> to Uvicorn, which initializes tables and mounts all API routers.</li>
      </ul>
      <div class="speaker-box">
        <strong>What to Say to Your Guide:</strong> "Sir, this diagram shows our zero-terminal system initiation. Our orchestrator cleans sockets, starts our asynchronous FastAPI backend on internal port 8005, and launches Apache Tomcat 11 on port 8080. Tomcat serves the React frontend and acts as the enterprise reverse proxy."
      </div>
    </div>
  </div>

  <!-- ==================== PAGE 2: FRONTEND CONTROL FLOW ==================== -->
  <div class="page-break"></div>
  <header class="doc-header">
    <div>{logo_img_tag}</div>
    <div class="doc-title-group">
      <div class="doc-title">G-Eval — Digital Examination Evaluation Platform</div>
      <div class="doc-subtitle">Frontend State Machine &amp; Screen Routing Flowchart</div>
      <div class="doc-meta-badge">REACT 19 · TYPESCRIPT · ROLE-BASED ACCESS CONTROL</div>
    </div>
  </header>

  <h2 class="sec-heading">2. Frontend Navigation &amp; Screen Control Flow (Conditional Logic)</h2>
  <p class="sec-desc">
    The central coordinator in <code>frontend/src/App.tsx</code> governs all UI branches, rendering full-screen portal experiences or the persistent administrative shell based on URL parameters, evaluation triggers, and user roles.
  </p>

  <div class="flowchart-wrapper">
    <div class="fc-grid-3">
      <div class="fc-card rose">
        <div class="fc-header">
          <span class="fc-step">Condition 1: Onboarding</span>
          <span class="fc-badge">Full-Screen</span>
        </div>
        <div class="fc-title">FacultyOnboard.tsx</div>
        <div class="fc-body">
          <strong>Trigger:</strong> <code>route === 'onboard'</code> or URL contains <code>?token=...</code><br>
          &bull; Token activation &amp; password setup.<br>
          &bull; WebRTC facial biometric registration.<br>
          &bull; On completion, transitions role to <code>faculty</code>.
        </div>
      </div>

      <div class="fc-card amber">
        <div class="fc-header">
          <span class="fc-step">Condition 2: Workspace</span>
          <span class="fc-badge amber">Full-Screen 3-Zone</span>
        </div>
        <div class="fc-title">Workspace.tsx</div>
        <div class="fc-body">
          <strong>Trigger:</strong> <code>openSchedule &amp;&amp; openScript</code><br>
          &bull; Suppresses sidebar and topbar.<br>
          &bull; Activates AI Proctor Sentinel.<br>
          &bull; 15-second draft autosave.<br>
          &bull; Submits final evaluation marks.
        </div>
      </div>

      <div class="fc-card primary">
        <div class="fc-header">
          <span class="fc-step">Condition 3: App Shell</span>
          <span class="fc-badge blue">Sidebar + Topbar</span>
        </div>
        <div class="fc-title">shell.tsx &amp; switch(route)</div>
        <div class="fc-body">
          <strong>Trigger:</strong> Default state.<br>
          &bull; Persistent navigation sidebar.<br>
          &bull; Role persona switcher dropdown.<br>
          &bull; Dynamic breadcrumb trail.<br>
          &bull; Routes to 1 of 13 console screens.
        </div>
      </div>
    </div>

    <div class="fc-connector">&darr; Screen Routing Matrix inside Default Shell (switch(route)) &darr;</div>

    <div class="fc-grid-3">
      <div class="fc-card slate">
        <div class="fc-title" style="font-size:8pt;">Academic Administration</div>
        <div class="fc-body" style="font-size:7pt;">
          &bull; <code>dashboard</code> &rarr; <strong>Dashboard.tsx</strong> (KPIs)<br>
          &bull; <code>setup</code> &rarr; <strong>AcademicSetup.tsx</strong> (Depts)<br>
          &bull; <code>exams</code> &rarr; <strong>ExaminationsSetup.tsx</strong> (QPs)
        </div>
      </div>
      <div class="fc-card slate">
        <div class="fc-title" style="font-size:8pt;">Scanning &amp; Allocation</div>
        <div class="fc-body" style="font-size:7pt;">
          &bull; <code>scan</code> &rarr; <strong>ScanCenter.tsx</strong> (6-Stages)<br>
          &bull; <code>faculty-mgmt</code> &rarr; <strong>FacultyManagement.tsx</strong><br>
          &bull; <code>allocation</code> &rarr; <strong>AllocationCenter.tsx</strong> (5 Modes)
        </div>
      </div>
      <div class="fc-card slate">
        <div class="fc-title" style="font-size:8pt;">Valuation &amp; Moderation</div>
        <div class="fc-body" style="font-size:7pt;">
          &bull; <code>faculty-dashboard</code> &rarr; <strong>FacultyDashboard.tsx</strong><br>
          &bull; <code>review</code> &rarr; <strong>ReviewWorkspace.tsx</strong> (Delta &gt;15%)<br>
          &bull; <code>all-evals</code> &rarr; <strong>AllEvaluations.tsx</strong> (Ledger)
        </div>
      </div>
    </div>
  </div>

  <div class="notes-box">
    <div class="notes-title">&bull; Pin-to-Pin Explanatory Notes: Flowchart 2</div>
    <div class="notes-content">
      <ul>
        <li><strong>Role-Based Access Control (RBAC)</strong>: Evaluator, Moderator, Administrator, and Scanner Operator roles see strictly filtered navigation views.</li>
        <li><strong>Separation of Duties</strong>: Administrators can oversee status and trigger allocation algorithms, but have zero UI capability to alter evaluator marks directly.</li>
        <li><strong>Proctoring Isolation</strong>: Once an evaluator starts grading, the UI strips all navigation distractions, full-screening the 3-zone workspace.</li>
      </ul>
      <div class="speaker-box">
        <strong>What to Say to Your Guide:</strong> "Sir, Flowchart 2 demonstrates the conditional routing engine in `App.tsx`. Notice how evaluation and candidate onboarding take over the full screen for security, while administrative routes operate in our role-gated App Shell with zero page reload latency."
      </div>
    </div>
  </div>

  <!-- ==================== PAGE 3: 5-STAGE INGESTION PIPELINE ==================== -->
  <div class="page-break"></div>
  <header class="doc-header">
    <div>{logo_img_tag}</div>
    <div class="doc-title-group">
      <div class="doc-title">G-Eval — Digital Examination Evaluation Platform</div>
      <div class="doc-subtitle">End-to-End Examination Ingestion &amp; Valuation Pipeline</div>
      <div class="doc-meta-badge">AES-256-GCM VAULT · ANONYMIZATION · AUDIT SEALS</div>
    </div>
  </header>

  <h2 class="sec-heading">3. Core Academic &amp; Examination Ingestion Pipeline Flowchart</h2>
  <p class="sec-desc">
    Traces the entire lifecycle of student answer scripts: physical batch digitization, automated identity suppression, AES-256-GCM vault encryption, double-blind grading, variance reconciliation, and gazette publishing.
  </p>

  <div class="ribbon">
    <div class="ribbon-item active">
      <div class="ribbon-title">Stage 1: Scan &amp; Vault</div>
      <div class="ribbon-sub">pypdf &middot; pyzbar &middot; AES-GCM</div>
    </div>
    <div class="ribbon-item active">
      <div class="ribbon-title">Stage 2: Allocation</div>
      <div class="ribbon-sub">5 Automated Strategies</div>
    </div>
    <div class="ribbon-item active">
      <div class="ribbon-title">Stage 3: Valuation</div>
      <div class="ribbon-sub">3-Zone Vector &middot; Proctor HUD</div>
    </div>
    <div class="ribbon-item active">
      <div class="ribbon-title">Stage 4: Moderation</div>
      <div class="ribbon-sub">Delta Variance &gt; 15%</div>
    </div>
    <div class="ribbon-item active">
      <div class="ribbon-title">Stage 5: Publication</div>
      <div class="ribbon-sub">Dual-Controller Ceremony</div>
    </div>
  </div>

  <div class="flowchart-wrapper">
    <div class="fc-grid-2">
      <div class="fc-card primary">
        <div class="fc-header"><span class="fc-step">Stage 1: Ingestion</span><span class="fc-badge blue">scanner.py</span></div>
        <div class="fc-title">Batch Ingestion &amp; Identity Masking</div>
        <div class="fc-body">
          &bull; Splits bulk scan PDF via <code>pypdf</code>.<br>
          &bull; Decodes barcode &amp; roll number with <code>pyzbar</code>.<br>
          &bull; Blanks cover pages 1–2 (student details hidden).<br>
          &bull; Generates token: <code>ANON-25OS-9124</code>.<br>
          &bull; Encrypts roll number with <strong>AES-256-GCM</strong> into <code>ProtectedScriptMapping</code>.
        </div>
      </div>

      <div class="fc-card emerald">
        <div class="fc-header"><span class="fc-step">Stage 2: Allocation</span><span class="fc-badge green">schedules.py</span></div>
        <div class="fc-title">Workload Distribution Matrix</div>
        <div class="fc-body">
          &bull; <strong>Random</strong>: Uniform distribution.<br>
          &bull; <strong>Equal Workload</strong>: Balanced quotas.<br>
          &bull; <strong>Expertise Match</strong>: Specialization check.<br>
          &bull; <strong>Blind Double-Marking</strong>: Identical scripts routed to Evaluator 1 and Evaluator 2.<br>
          &bull; <strong>Quota-Constrained</strong>: Daily caps enforced.
        </div>
      </div>
    </div>

    <div class="fc-connector">&darr; Valuation &rarr; Moderation &rarr; Publication &darr;</div>

    <div class="fc-grid-3">
      <div class="fc-card amber">
        <div class="fc-header"><span class="fc-step">Stage 3: Grading</span><span class="fc-badge amber">Workspace.tsx</span></div>
        <div class="fc-title">3-Zone Evaluation</div>
        <div class="fc-body">
          &bull; Face verification challenge.<br>
          &bull; Vector canvas overlays.<br>
          &bull; 0.5-step rubric limits.<br>
          &bull; 15-second draft autosave.
        </div>
      </div>

      <div class="fc-card rose">
        <div class="fc-header"><span class="fc-step">Stage 4: Review</span><span class="fc-badge">reviews.py</span></div>
        <div class="fc-title">Moderation Queue</div>
        <div class="fc-body">
          &bull; Auto-detects |E1 - E2| &gt; 15%.<br>
          &bull; 3-pane reconciliation.<br>
          &bull; Moderator final override.<br>
          &bull; Freeze ceremony locks marks.
        </div>
      </div>

      <div class="fc-card indigo">
        <div class="fc-header"><span class="fc-step">Stage 5: Ceremony</span><span class="fc-badge purple">vault.py</span></div>
        <div class="fc-title">Gazette Publishing</div>
        <div class="fc-body">
          &bull; Dual-Controller MFA sign-off.<br>
          &bull; AES-256-GCM decryption.<br>
          &bull; Merge roll numbers &amp; marks.<br>
          &bull; SHA-256 sealed gazette PDF.
        </div>
      </div>
    </div>
  </div>

  <div class="notes-box">
    <div class="notes-title">&bull; Pin-to-Pin Explanatory Notes: Flowchart 3</div>
    <div class="notes-content">
      <ul>
        <li><strong>Anonymity by Design</strong>: Faculty members only ever see opaque identifiers (e.g. <code>ANON-25OS-9124</code>). Student names and roll numbers do not exist in the evaluator payload.</li>
        <li><strong>Dual-Controller Ceremony</strong>: De-anonymization is cryptographically impossible for a single administrator; it requires two distinct Exam Controllers to authorize the decryption ceremony.</li>
      </ul>
      <div class="speaker-box">
        <strong>What to Say to Your Guide:</strong> "Sir, Flowchart 3 is our core pipeline. Student identities are immediately encrypted with AES-256-GCM. Faculty grade completely blind. Only after grades are frozen do two Exam Controllers execute the de-anonymization ceremony to produce the university gazette."
      </div>
    </div>
  </div>

  <!-- ==================== PAGE 4: 3-ZONE WORKSPACE & TOMCAT GATEWAY ==================== -->
  <div class="page-break"></div>
  <header class="doc-header">
    <div>{logo_img_tag}</div>
    <div class="doc-title-group">
      <div class="doc-title">G-Eval — Digital Examination Evaluation Platform</div>
      <div class="doc-subtitle">Faculty 3-Zone Workspace &amp; Apache Tomcat 11 Ingress Architecture</div>
      <div class="doc-meta-badge">JAKARTA SERVLET 6.0 · HTML5 VECTOR CANVAS · PROCTOR SENTINEL</div>
    </div>
  </header>

  <h2 class="sec-heading">4. Faculty 3-Zone Evaluation Workspace Execution Flowchart</h2>
  <div class="flowchart-wrapper">
    <div class="fc-grid-3">
      <div class="fc-card slate">
        <div class="fc-header"><span class="fc-step">Zone 1: Navigation</span><span class="fc-badge">WorkspaceScript.tsx</span></div>
        <div class="fc-title">Navigator &amp; Question Jump</div>
        <div class="fc-body">
          &bull; Thumbnail strip for all pages.<br>
          &bull; Page click triggers <code>PageFlip</code>.<br>
          &bull; Question index auto-pans canvas.<br>
          &bull; Dynamic grading progress bar.
        </div>
      </div>

      <div class="fc-card emerald">
        <div class="fc-header"><span class="fc-step">Zone 2: Canvas Overlay</span><span class="fc-badge green">Proctor HUD</span></div>
        <div class="fc-title">Vector Engine &amp; Proctoring</div>
        <div class="fc-body">
          &bull; 5 Vector Tools: Pen, Highlight, &check;, &cross;, Sticky.<br>
          &bull; Mathematical <code>(x, y)</code> vector coordinates.<br>
          &bull; WebRTC Evaluator Gaze Tracking.<br>
          &bull; Pauses timer if examiner leaves workstation.
        </div>
      </div>

      <div class="fc-card primary">
        <div class="fc-header"><span class="fc-step">Zone 3: Scoring</span><span class="fc-badge blue">Rubric Stepper</span></div>
        <div class="fc-title">Structured Mark Entry</div>
        <div class="fc-body">
          &bull; 0.5-step score steppers.<br>
          &bull; Strict upper-bound rubric validation.<br>
          &bull; Instant standard comment chips.<br>
          &bull; 15-second draft autosave to backend.<br>
          &bull; Requires 100% graded before submit.
        </div>
      </div>
    </div>
  </div>

  <h2 class="sec-heading">5. Apache Tomcat 11 Enterprise Gateway Architecture</h2>
  <div class="flowchart-wrapper">
    <div class="fc-grid-2">
      <div class="fc-card indigo">
        <div class="fc-header"><span class="fc-step">Campus Ingress (Port 8080)</span><span class="fc-badge purple">Apache Tomcat 11</span></div>
        <div class="fc-title">ReverseProxyServlet.java (Jakarta Servlet 6.0)</div>
        <div class="fc-body">
          &bull; <strong>Static Assets</strong>: Tomcat serves compiled React 19 SPA (<code>ROOT.war</code>).<br>
          &bull; <strong>SPA Fallback</strong>: <code>web.xml</code> maps 404 &rarr; <code>index.html</code> for client routing.<br>
          &bull; <strong>Reverse Proxy</strong>: Proxies <code>/api/v1/*</code> and <code>/docs</code> to port 8005 using Java 21+ <code>HttpClient</code>.<br>
          &bull; <strong>Zero External JARs</strong>: Pure standard library implementation.
        </div>
      </div>

      <div class="fc-card emerald">
        <div class="fc-header"><span class="fc-step">Asynchronous Core (Port 8005)</span><span class="fc-badge green">FastAPI / Uvicorn</span></div>
        <div class="fc-title">Python ASGI Worker Layer</div>
        <div class="fc-body">
          &bull; Internal isolated port (8005) immune to dev port collisions.<br>
          &bull; Executes C-extensions for cryptography and PDF parsing.<br>
          &bull; Handles real-time draft autosaves and biometric hashes.<br>
          &bull; Persists mutations to SQLite WAL database.
        </div>
      </div>
    </div>
  </div>

  <div class="notes-box">
    <div class="notes-title">&bull; Pin-to-Pin Explanatory Notes: Flowcharts 4 &amp; 5</div>
    <div class="notes-content">
      <ul>
        <li><strong>Vector Independence</strong>: Annotations are vector coordinates, not raster sketches, ensuring razor-sharp rendering on any monitor or printout.</li>
        <li><strong>Enterprise Compliance</strong>: Apache Tomcat fulfills campus IT network requirements as an edge reverse proxy, while FastAPI provides high-speed Python cryptographic processing.</li>
      </ul>
      <div class="speaker-box">
        <strong>What to Say to Your Guide:</strong> "Sir, here is our 3-Zone Workspace and Tomcat Gateway. The workspace prevents over-marking with 0.5-step bounds and proctors examiner presence. Apache Tomcat 11 serves as our institutional gateway on port 8080, reverse-proxying API traffic to our asynchronous Python backend on port 8005."
      </div>
    </div>
  </div>

  <!-- ==================== PAGE 5: COMPLETE FILE MATRIX ==================== -->
  <div class="page-break"></div>
  <header class="doc-header">
    <div>{logo_img_tag}</div>
    <div class="doc-title-group">
      <div class="doc-title">G-Eval — Digital Examination Evaluation Platform</div>
      <div class="doc-subtitle">Complete 65-File Directory &amp; Single Responsibility Matrix</div>
      <div class="doc-meta-badge">REPOSITORY INVENTORY · AUDITABLE RESPONSIBILITIES</div>
    </div>
  </header>

  <h2 class="sec-heading">6. Master Operational File Inventory &amp; Dependencies</h2>

  <h3 class="sub-heading">6.1 Root Launchers &amp; Gateway Configurations</h3>
  <table class="matrix-table">
    <thead>
      <tr>
        <th style="width:22%;">File Name</th>
        <th style="width:40%;">Primary Responsibility &amp; Role</th>
        <th style="width:20%;">Inbound Triggers</th>
        <th style="width:18%;">Downstream Links</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="file-name">run_tomcat.py</td>
        <td>Primary Production Launcher: Cleans sockets, spawns FastAPI on 8005, boots Tomcat on 8080, auto-opens browser.</td>
        <td>VS Code (F5), run_tomcat.bat</td>
        <td>main.py, catalina.bat</td>
      </tr>
      <tr>
        <td class="file-name">run_tomcat.bat</td>
        <td>1-Click Windows batch script for zero-terminal Tomcat launch.</td>
        <td>User double-click</td>
        <td>run_tomcat.py</td>
      </tr>
      <tr>
        <td class="file-name">build_tomcat_war.py</td>
        <td>Automated pipeline: builds React, compiles ReverseProxyServlet with javac, builds ROOT.war, deploys to Tomcat.</td>
        <td>Developer execution</td>
        <td>frontend/dist, Tomcat webapps</td>
      </tr>
      <tr>
        <td class="file-name">.vscode/launch.json</td>
        <td>VS Code debug configuration enabling 1-click F5 launch of G-Eval under Apache Tomcat.</td>
        <td>User pressing F5</td>
        <td>run_tomcat.py</td>
      </tr>
      <tr>
        <td class="file-name">run.py / run.bat</td>
        <td>Development runner: boots FastAPI on 8000 and Vite dev server on 5173.</td>
        <td>Terminal / double-click</td>
        <td>main.py, npm run dev</td>
      </tr>
      <tr>
        <td class="file-name">ReverseProxyServlet.java</td>
        <td>Custom Jakarta Servlet 6.0 proxy streaming /api/v1/* from Tomcat to FastAPI on port 8005.</td>
        <td>Tomcat Catalina container</td>
        <td>FastAPI on 8005</td>
      </tr>
      <tr>
        <td class="file-name">web.xml</td>
        <td>Tomcat deployment descriptor mapping API routes, session policies, and SPA 404 routing fallbacks.</td>
        <td>Tomcat WAR deployment</td>
        <td>ReverseProxyServlet</td>
      </tr>
    </tbody>
  </table>

  <h3 class="sub-heading">6.2 Backend Core &amp; API Domain Routers (FastAPI)</h3>
  <table class="matrix-table">
    <thead>
      <tr>
        <th style="width:22%;">File Name</th>
        <th style="width:40%;">Primary Responsibility &amp; Role</th>
        <th style="width:20%;">Inbound Triggers</th>
        <th style="width:18%;">Downstream Links</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="file-name">backend/app/main.py</td>
        <td>FastAPI application root; creates DB schema with WAL persistence; mounts all 11 domain routers.</td>
        <td>Uvicorn / run_tomcat.py</td>
        <td>All routers, database.py</td>
      </tr>
      <tr>
        <td class="file-name">core/security.py</td>
        <td>AES-256-GCM cipher for identity vault; PBKDF2 salt derivation; SHA-256 audit chaining; JWT tokens.</td>
        <td>auth.py, vault.py, audit.py</td>
        <td>cryptography.hazmat</td>
      </tr>
      <tr>
        <td class="file-name">worker/scanner.py</td>
        <td>Background ingestion worker: splits bulk PDFs with pypdf, extracts barcodes with pyzbar, blanks cover pages.</td>
        <td>api/scan.py</td>
        <td>storage/scripts/, pypdf</td>
      </tr>
      <tr>
        <td class="file-name">api/scan.py</td>
        <td>Handles batch PDF uploads, triggers ingestion workers, and manages exception ticket resolution.</td>
        <td>ScanCenter.tsx</td>
        <td>scanner.py, document.py</td>
      </tr>
      <tr>
        <td class="file-name">api/vault.py</td>
        <td>Enforces Dual-Controller De-anonymization Ceremony sign-off and queries encrypted student mappings.</td>
        <td>IdentityVault.tsx, results.py</td>
        <td>security.py, academic.py</td>
      </tr>
      <tr>
        <td class="file-name">api/evaluations.py</td>
        <td>Manages autosave drafts, per-question marks entry, rubric limits, and vector annotation storage.</td>
        <td>Workspace.tsx</td>
        <td>evaluation.py, audit.py</td>
      </tr>
      <tr>
        <td class="file-name">api/reviews.py</td>
        <td>Detects score variance deltas &gt;15%, presents 3-pane moderator view, and logs reconciliation scores.</td>
        <td>ReviewWorkspace.tsx</td>
        <td>review.py, evaluation.py</td>
      </tr>
      <tr>
        <td class="file-name">api/freeze.py</td>
        <td>Enforces score immutability by transitioning evaluations to FROZEN status, permanently disabling edits.</td>
        <td>ResultPublication.tsx</td>
        <td>evaluation.py, audit.py</td>
      </tr>
      <tr>
        <td class="file-name">api/results.py</td>
        <td>Orchestrates result publishing, merges decrypted student identities, calculates SGPA, and compiles gazette.</td>
        <td>ResultPublication.tsx</td>
        <td>vault.py, evaluation.py</td>
      </tr>
      <tr>
        <td class="file-name">api/audit.py</td>
        <td>Cryptographic audit ledger query and verification endpoint calculating SHA-256 block chain seal integrity.</td>
        <td>AuditLogs.tsx</td>
        <td>audit.py, security.py</td>
      </tr>
    </tbody>
  </table>

  <h3 class="sub-heading">6.3 Frontend Application Architecture (React 19)</h3>
  <table class="matrix-table">
    <thead>
      <tr>
        <th style="width:22%;">File Name</th>
        <th style="width:40%;">Primary Responsibility &amp; Role</th>
        <th style="width:20%;">Inbound Triggers</th>
        <th style="width:18%;">Downstream Links</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="file-name">frontend/src/App.tsx</td>
        <td>Central router and state machine coordinating role-based navigation, full-screen portals, and modals.</td>
        <td>main.tsx</td>
        <td>All screen components</td>
      </tr>
      <tr>
        <td class="file-name">frontend/src/lib/api.ts</td>
        <td>Dynamic REST client auto-detecting Tomcat port 8080 vs. Vite dev port 8000 for seamless API calls.</td>
        <td>Used across all screens</td>
        <td>FastAPI backend</td>
      </tr>
      <tr>
        <td class="file-name">screens/Workspace.tsx</td>
        <td>Flagship 3-zone evaluation workspace: Zone 1 navigation, Zone 2 vector canvas, Zone 3 rubric marks.</td>
        <td>App.tsx (on script open)</td>
        <td>WorkspaceScript.tsx</td>
      </tr>
      <tr>
        <td class="file-name">WorkspaceProctorSentinel.tsx</td>
        <td>Continuous background examiner proctor monitoring facial presence, multiple viewers, and tab focus.</td>
        <td>Workspace.tsx</td>
        <td>faceDetector.ts, biometrics.ts</td>
      </tr>
      <tr>
        <td class="file-name">screens/FacultyOnboard.tsx</td>
        <td>Full-screen candidate onboarding portal for personal verification and biometric facial registration.</td>
        <td>App.tsx (?token= link)</td>
        <td>api.ts, biometrics.ts</td>
      </tr>
      <tr>
        <td class="file-name">screens/IdentityVault.tsx</td>
        <td>Identity protection screen with AES-256-GCM encrypted mappings and Dual-Controller Ceremony workflow.</td>
        <td>App.tsx (vault route)</td>
        <td>api.ts, shell.tsx</td>
      </tr>
      <tr>
        <td class="file-name">screens/ResultPublication.tsx</td>
        <td>Result publication console: mark freezing, SGPA calculation, gazette generation, and public release.</td>
        <td>App.tsx (publication route)</td>
        <td>api.ts</td>
      </tr>
      <tr>
        <td class="file-name">screens/AuditLogs.tsx</td>
        <td>Cryptographic audit log dashboard displaying immutable event stream and SHA-256 blockchain verification.</td>
        <td>App.tsx (audit route)</td>
        <td>api.ts</td>
      </tr>
    </tbody>
  </table>

</body>
</html>
"""

    html_file = ROOT_DIR / "architecture_guide.html"
    pdf_file = ROOT_DIR / "GEval_Master_Architecture_and_Flowcharts_Guide.pdf"

    with open(html_file, "w", encoding="utf-8") as f:
        f.write(html_content)
    print(f"  [1/2] HTML Source Generated: {html_file.name} ({os.path.getsize(html_file)} bytes)")

    edge_paths = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    ]
    browser = next((p for p in edge_paths if os.path.exists(p)), None)
    if not browser:
        print("[!] No Chromium browser (Edge/Chrome) found for PDF conversion.", file=sys.stderr)
        sys.exit(1)

    print(f"  [2/2] Converting to PDF via Headless Edge: {browser} ...")
    cmd = [
        browser,
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_file}",
        str(html_file),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if pdf_file.exists() and os.path.getsize(pdf_file) > 1000:
        print("=" * 72)
        print("  PDF GENERATION COMPLETED SUCCESSFULLY!")
        print(f"  -> PDF Location: {pdf_file}")
        print(f"  -> File Size:    {os.path.getsize(pdf_file) / 1024:.1f} KB")
        print("=" * 72)
    else:
        print(f"[!] PDF generation failed: {res.stderr}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
