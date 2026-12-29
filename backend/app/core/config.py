import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BASE_DIR.parent
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(BASE_DIR / ".env")

STORAGE_DIR = BASE_DIR.parent / "storage"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)
SCRIPTS_DIR = STORAGE_DIR / "scripts"
SCRIPTS_DIR.mkdir(parents=True, exist_ok=True)
BATCHES_DIR = STORAGE_DIR / "batches"
BATCHES_DIR.mkdir(parents=True, exist_ok=True)

class Settings:
    PROJECT_NAME: str = "G-Eval — Digital Examination Evaluation Platform (GITAM)"
    VERSION: str = "3.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "geval-gitam-capstone-ultra-secure-jwt-secret-key-2025")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Cryptographic Vault Key for AES-GCM (32 bytes = 256 bits hex)
    VAULT_AES_KEY: str = os.getenv("VAULT_AES_KEY", "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef")
    
    # Database URL
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        f"sqlite:///{STORAGE_DIR / 'anseris.db'}"
    )

    # Real Internet SMTP Mail Dispatch Configuration
    SMTP_ENABLED: bool = os.getenv("SMTP_ENABLED", "false").lower() in ("true", "1", "yes")
    SMTP_HOST: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: str = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")
    SMTP_FROM_EMAIL: str = os.getenv("SMTP_FROM_EMAIL", "")
    SMTP_FROM_NAME: str = os.getenv("SMTP_FROM_NAME", "G-Eval Controller of Examinations (GITAM)")
    SMTP_USE_TLS: bool = os.getenv("SMTP_USE_TLS", "true").lower() in ("true", "1", "yes")
    
    STORAGE_PATH: Path = STORAGE_DIR
    SCRIPTS_PATH: Path = SCRIPTS_DIR
    BATCHES_PATH: Path = BATCHES_DIR

settings = Settings()

