"""
Anseris — Digital Examination Evaluation Platform
Unified Full-Stack Development Runner

Starts both FastAPI Backend (port 8000) and Vite Frontend (port 5173) concurrently.
Allows 1-click execution directly from VS Code ("Run" button / F5) without opening
multiple terminal windows.
"""

import os
import sys
import time
import subprocess
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR / "frontend"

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
            subprocess.call(["taskkill", "/F", "/PID", str(p)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            time.sleep(0.5)
    except Exception:
        pass

def main():
    if "--tomcat" in sys.argv:
        import run_tomcat
        run_tomcat.main()
        return

    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
            sys.stderr.reconfigure(encoding="utf-8")
        except Exception:
            pass

    # Ensure ports are free before starting
    free_port(8000)
    free_port(5173)

    print("=" * 72)
    print("  G-EVAL (GITAM) -- Digital Examination Evaluation Platform")
    print("  Unified Full-Stack Development Runner")
    print("=" * 72)
    print(f"  Root Directory: {ROOT_DIR}")
    print(f"  Python Runtime: {sys.executable}")
    print("-" * 72)

    # 1. Start Backend (FastAPI on http://127.0.0.1:8000)
    print("[1/2] Starting FastAPI Backend on http://127.0.0.1:8000 ...")
    backend_cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "backend.app.main:app",
        "--host",
        "127.0.0.1",
        "--port",
        "8000",
        "--reload",
    ]
    
    # On Windows, use creationflags or shell appropriately
    backend_proc = subprocess.Popen(
        backend_cmd,
        cwd=ROOT_DIR,
    )

    # 2. Start Frontend (Vite on http://localhost:5173)
    print("[2/2] Starting Vite Frontend on http://localhost:5173 ...")
    npm_cmd = "npm run dev"
    frontend_proc = subprocess.Popen(
        npm_cmd,
        cwd=FRONTEND_DIR,
        shell=True,
    )

    print("-" * 72)
    print("  STATUS: Both servers are booting up concurrently!")
    print("  -> Web App URL:      http://localhost:5173")
    print("  -> API Swagger Docs: http://127.0.0.1:8000/docs")
    print("  -> Press Ctrl+C in this terminal to stop both servers safely.")
    print("=" * 72)

    # Optional: wait 2 seconds and open browser
    time.sleep(2)
    try:
        webbrowser.open("http://localhost:5173")
    except Exception:
        pass

    try:
        # Keep runner alive while child processes run
        while True:
            # Check if any process terminated unexpectedly
            b_poll = backend_proc.poll()
            f_poll = frontend_proc.poll()
            if b_poll is not None:
                print(f"[!] Backend process exited with code {b_poll}")
                break
            if f_poll is not None:
                print(f"[!] Frontend process exited with code {f_poll}")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[*] Shutting down Anseris full-stack services gracefully...")
    finally:
        if backend_proc.poll() is None:
            backend_proc.terminate()
            backend_proc.wait(timeout=5)
        if frontend_proc.poll() is None:
            if os.name == "nt":
                subprocess.call(["taskkill", "/F", "/T", "/PID", str(frontend_proc.pid)])
            else:
                frontend_proc.terminate()
        print("[✓] All Anseris services stopped successfully.")

if __name__ == "__main__":
    main()
