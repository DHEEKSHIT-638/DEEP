import os
import base64
import hashlib
import hmac
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any
from jose import jwt
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from backend.app.core.config import settings

def hash_password(password: str) -> str:
    """Salted PBKDF2-HMAC-SHA256 password hash."""
    salt = os.urandom(16)
    key = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
    return base64.b64encode(salt + key).decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        data = base64.b64decode(hashed_password.encode("utf-8"))
        salt = data[:16]
        expected_key = data[16:]
        key = hashlib.pbkdf2_hmac("sha256", plain_password.encode("utf-8"), salt, 100000)
        return hmac.compare_digest(key, expected_key)
    except Exception:
        return False

def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except Exception:
        return None

# =========================================================================
# Cryptographic Vault Encryption (AES-GCM 256-bit)
# For Section 10 & 22: Protecting Student Roll Number <-> Script ID Mapping
# =========================================================================

def encrypt_vault_payload(plaintext: str, key_hex: Optional[str] = None) -> str:
    """Encrypts confidential roll numbers / identities before storing in mapping table."""
    key = bytes.fromhex(key_hex or settings.VAULT_AES_KEY)
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)  # 96-bit standard nonce for GCM
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode("utf-8"), None)
    return base64.b64encode(nonce + ciphertext).decode("utf-8")

def decrypt_vault_payload(encrypted_b64: str, key_hex: Optional[str] = None) -> str:
    """Decrypts confidential identities only during authorized result decoding."""
    key = bytes.fromhex(key_hex or settings.VAULT_AES_KEY)
    aesgcm = AESGCM(key)
    data = base64.b64decode(encrypted_b64.encode("utf-8"))
    nonce = data[:12]
    ciphertext = data[12:]
    decrypted = aesgcm.decrypt(nonce, ciphertext, None)
    return decrypted.decode("utf-8")
