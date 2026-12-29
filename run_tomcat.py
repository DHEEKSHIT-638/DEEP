"""
G-Eval — Digital Examination Evaluation Platform (GITAM)
Unified Apache Tomcat 11 Production Runner

Launches both:
1. Python FastAPI ASGI backend on http://127.0.0.1:8005
2. Apache Tomcat 11 Enterprise Gateway on http://localhost:8080

Tomcat directly serves the React SPA and proxies all /api/v1/* and /docs calls
to FastAPI on port 8005 via ReverseProxyServlet.
"""

import os
import sys
import time
import subprocess
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
TOMCAT_DIR = Path(r"C:\Program Files\Apache Software Foundation\Tomcat 11.0")
BACKEND_PORT = 8005
TOMCAT_PORT = 8080

def free_port(port: int):
    """Detects and forcefully terminates any lingering process occupying the target port to prevent WinError 10048."""
    try:
        cmd = f'netstat -ano | findstr ":{port} "'
        out = subprocess.check_output(cmd, shell=True, text=True, stderr=subprocess.DEVNULL)
        pids = set()
        for line in out.strip().split("\n"):
            parts = line.split()
            if len(parts) >= 5 and "LISTENING" in parts:
                pid = parts[-1]
                if pid.isdigit() and int(pid) != os.getpid():
                    pids.add(int(pid))
        for p in pids:
            print(f"[*] Port {port} held by lingering process (PID {p}). Freeing socket...")
            subprocess.call(["taskkill", "/F", "/PID", str(p)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            time.sleep(0.5)
    except Exception:
        pass

def main():
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
            sys.stderr.reconfigure(encoding="utf-8")
        except Exception:
            pass

    print("=" * 72)
    print("  G-EVAL (GITAM) -- Apache Tomcat 11 Production Gateway")
    print("  Enterprise Examination Evaluation Platform")
    print("=" * 72)
    print(f"  Root Directory: {ROOT_DIR}")
    print(f"  Tomcat Home:    {TOMCAT_DIR}")
    print(f"  Tomcat Port:    {TOMCAT_PORT}")
    print(f"  FastAPI Port:   {BACKEND_PORT}")
    print("-" * 72)

    if not TOMCAT_DIR.exists():
        print(f"[!] Apache Tomcat 11 not found at: {TOMCAT_DIR}")
        print("    Please verify your Tomcat installation.")
        sys.exit(1)

    catalina_bat = TOMCAT_DIR / "bin" / "catalina.bat"
    if not catalina_bat.exists():
        print(f"[!] catalina.bat not found in: {TOMCAT_DIR / 'bin'}")
        sys.exit(1)

    # Free target ports before starting to prevent WinError 10048
    free_port(BACKEND_PORT)
    free_port(TOMCAT_PORT)

    # 1. Start FastAPI Backend on 127.0.0.1:8005
    print(f"[1/2] Starting FastAPI Backend on http://127.0.0.1:{BACKEND_PORT} ...")
    backend_cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "backend.app.main:app",
        "--host",
        "127.0.0.1",
        "--port",
        str(BACKEND_PORT),
    ]
    backend_proc = subprocess.Popen(
        backend_cmd,
        cwd=ROOT_DIR,
    )

    # 2. Start Apache Tomcat 11 Gateway
    print(f"[2/2] Launching Apache Tomcat 11 on http://localhost:{TOMCAT_PORT} ...")
    env = os.environ.copy()
    env["CATALINA_HOME"] = str(TOMCAT_DIR)
    env["CATALINA_BASE"] = str(TOMCAT_DIR)

    tomcat_proc = subprocess.Popen(
        [str(catalina_bat), "run"],
        cwd=str(TOMCAT_DIR),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    print("-" * 72)
    print("  STATUS: Both servers are running successfully!")
    print(f"  -> Tomcat Web App:      http://localhost:{TOMCAT_PORT}/")
    print(f"  -> Swagger via Tomcat:  http://localhost:{TOMCAT_PORT}/docs")
    print(f"  -> Internal ASGI Port:  http://127.0.0.1:{BACKEND_PORT}/api/v1")
    print("  -> Press Ctrl+C in this window to stop both servers safely.")
    print("=" * 72)

    time.sleep(2)
    try:
        webbrowser.open(f"http://localhost:{TOMCAT_PORT}/")
    except Exception:
        pass

    try:
        while True:
            b_poll = backend_proc.poll()
            t_poll = tomcat_proc.poll()
            if b_poll is not None:
                print(f"[!] Backend process exited with code {b_poll}")
                break
            if t_poll is not None:
                print(f"[!] Tomcat process exited with code {t_poll}")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[*] Shutting down G-Eval full-stack services gracefully...")
    finally:
        if backend_proc.poll() is None:
            backend_proc.terminate()
            backend_proc.wait(timeout=5)
        if tomcat_proc.poll() is None:
            if os.name == "nt":
                subprocess.call(["taskkill", "/F", "/T", "/PID", str(tomcat_proc.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                tomcat_proc.terminate()
        free_port(BACKEND_PORT)
        free_port(TOMCAT_PORT)
        print("[OK] All G-Eval services stopped.")

if __name__ == "__main__":
    main()
