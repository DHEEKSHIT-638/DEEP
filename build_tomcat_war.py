"""
G-Eval — Digital Examination Evaluation Platform (GITAM)
Automated Apache Tomcat 11 Packaging & Deployment Pipeline

This script:
1. Compiles the React 19 single-page application ('npm run build') into frontend/dist/
2. Compiles the Java ReverseProxyServlet.java using javac against Tomcat's servlet-api.jar
3. Packages the complete web application into:
   - geval.war (accessed at http://localhost:8080/geval)
   - ROOT.war (accessed directly at http://localhost:8080/)
4. Deploys the application directly into Apache Tomcat 11 webapps/ directory
"""

import os
import sys
import shutil
import zipfile
import subprocess
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR / "frontend"
TOMCAT_DIR = ROOT_DIR / "tomcat"
SRC_JAVA = TOMCAT_DIR / "src" / "edu" / "gitam" / "geval" / "proxy" / "ReverseProxyServlet.java"
WEB_XML = TOMCAT_DIR / "src" / "WEB-INF" / "web.xml"
STAGING_DIR = TOMCAT_DIR / "dist" / "geval"
WAR_PATH = TOMCAT_DIR / "dist" / "geval.war"
ROOT_WAR_PATH = TOMCAT_DIR / "dist" / "ROOT.war"

# Standard Windows installation paths for Apache Tomcat
DEFAULT_TOMCAT_HOME = Path(r"C:\Program Files\Apache Software Foundation\Tomcat 11.0")

def find_tomcat_home() -> Path:
    env_home = os.getenv("CATALINA_HOME") or os.getenv("TOMCAT_HOME")
    if env_home and Path(env_home).exists():
        return Path(env_home)
    if DEFAULT_TOMCAT_HOME.exists():
        return DEFAULT_TOMCAT_HOME
    raise FileNotFoundError("Could not find Apache Tomcat installation. Please set CATALINA_HOME.")

def find_javac() -> str:
    javac_path = shutil.which("javac")
    if javac_path:
        return javac_path
    oracle_default = Path(r"C:\Program Files\Common Files\Oracle\Java\javapath\javac.exe")
    if oracle_default.exists():
        return str(oracle_default)
    raise FileNotFoundError("Could not find 'javac' on PATH. Please ensure JDK 17+ or JDK 21+ is installed.")

def build_frontend():
    print("[1/4] Building React frontend for production (npm run build)...")
    res = subprocess.run("npm run build", cwd=str(FRONTEND_DIR), shell=True)
    if res.returncode != 0:
        raise RuntimeError("Frontend build failed. Please inspect npm logs.")
    print("  [OK] React frontend successfully compiled into frontend/dist/")

def compile_servlet(tomcat_home: Path, javac_bin: str):
    print(f"[2/4] Compiling ReverseProxyServlet.java against Tomcat 11 servlet-api...")
    servlet_api = tomcat_home / "lib" / "servlet-api.jar"
    if not servlet_api.exists():
        raise FileNotFoundError(f"Missing servlet-api.jar in {tomcat_home / 'lib'}")

    classes_dir = TOMCAT_DIR / "build" / "classes"
    classes_dir.mkdir(parents=True, exist_ok=True)

    cmd = [
        javac_bin,
        "-cp",
        str(servlet_api),
        "-d",
        str(classes_dir),
        str(SRC_JAVA),
    ]
    res = subprocess.run(cmd)
    if res.returncode != 0:
        raise RuntimeError("Java compilation of ReverseProxyServlet failed.")
    print("  [OK] ReverseProxyServlet.class successfully compiled.")
    return classes_dir

def assemble_and_package(classes_dir: Path):
    print("[3/4] Assembling G-Eval Tomcat Web Application...")
    if STAGING_DIR.exists():
        shutil.rmtree(STAGING_DIR)
    STAGING_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Copy static frontend assets to staging root
    frontend_dist = FRONTEND_DIR / "dist"
    for item in frontend_dist.iterdir():
        if item.is_dir():
            shutil.copytree(item, STAGING_DIR / item.name)
        else:
            shutil.copy2(item, STAGING_DIR / item.name)

    # 2. Setup WEB-INF
    web_inf = STAGING_DIR / "WEB-INF"
    web_inf.mkdir(parents=True, exist_ok=True)
    shutil.copy2(WEB_XML, web_inf / "web.xml")

    # 3. Setup WEB-INF/classes
    target_classes = web_inf / "classes"
    shutil.copytree(classes_dir, target_classes)

    # 4. Create WAR archives
    WAR_PATH.parent.mkdir(parents=True, exist_ok=True)
    print(f"  Packaging into WAR archive: {WAR_PATH.name} ...")
    create_war(STAGING_DIR, WAR_PATH)
    shutil.copy2(WAR_PATH, ROOT_WAR_PATH)
    print(f"  [OK] Created {WAR_PATH.name} and {ROOT_WAR_PATH.name} successfully.")

def create_war(source_dir: Path, target_war: Path):
    with zipfile.ZipFile(target_war, "w", zipfile.ZIP_DEFLATED) as war:
        for root, dirs, files in os.walk(source_dir):
            for file in files:
                abs_path = Path(root) / file
                rel_path = abs_path.relative_to(source_dir)
                war.write(abs_path, str(rel_path).replace("\\", "/"))

def deploy_to_tomcat(tomcat_home: Path):
    print(f"[4/4] Deploying to Apache Tomcat webapps: {tomcat_home / 'webapps'} ...")
    webapps = tomcat_home / "webapps"
    if not webapps.exists():
        raise FileNotFoundError(f"Tomcat webapps directory does not exist: {webapps}")

    # Copy ROOT.war (so G-Eval is the primary application on http://localhost:8080/)
    target_root_war = webapps / "ROOT.war"
    target_geval_war = webapps / "geval.war"

    # Remove existing unpacked ROOT folder if it exists to trigger fresh unpack
    target_root_dir = webapps / "ROOT"
    if target_root_dir.exists():
        try:
            shutil.rmtree(target_root_dir)
        except Exception:
            pass

    shutil.copy2(ROOT_WAR_PATH, target_root_war)
    shutil.copy2(WAR_PATH, target_geval_war)
    print("  [OK] Deployed ROOT.war and geval.war to Tomcat webapps/")

def main():
    print("=" * 72)
    print("  G-EVAL (GITAM) -- Apache Tomcat 11 Packaging & Deployment Engine")
    print("=" * 72)

    try:
        tomcat_home = find_tomcat_home()
        javac_bin = find_javac()
        print(f"  Tomcat Home:  {tomcat_home}")
        print(f"  Java Compiler: {javac_bin}")
        print("-" * 72)

        build_frontend()
        classes_dir = compile_servlet(tomcat_home, javac_bin)
        assemble_and_package(classes_dir)
        deploy_to_tomcat(tomcat_home)

        print("=" * 72)
        print("  DEPLOYMENT STATUS: SUCCESSFUL!")
        print("  -> Application URL (Root):    http://localhost:8080/")
        print("  -> Application URL (Context): http://localhost:8080/geval/")
        print("  -> Reverse Proxy Target:      http://127.0.0.1:8000/api/v1")
        print("  -> Swagger Docs via Tomcat:   http://localhost:8080/docs")
        print("-" * 72)
        print("  Next Step: Start Tomcat 11 (e.g., 'net start Tomcat11' or via Services)")
        print("  and ensure FastAPI backend is running via 'python run.py' or uvicorn.")
        print("=" * 72)
    except Exception as e:
        print(f"\n[!] Build/Deployment Error: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
