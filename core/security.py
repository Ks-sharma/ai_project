from datetime import datetime, timezone
import hashlib

import bcrypt
from jose import jwt

from core.config import require_setting, settings

GOVERNMENT_TOKEN_ISSUER = "ai-project2-api"
ACCESS_TOKEN_AUDIENCE = "ai-project2-client"

def _bcrypt_input(password: str) -> bytes:
    # Pre-hash to avoid bcrypt's 72-byte input limit for long passwords.
    return hashlib.sha256(password.encode("utf-8")).hexdigest().encode("ascii")

def hash_password(password: str) -> str:
    return bcrypt.hashpw(_bcrypt_input(password), bcrypt.gensalt()).decode("utf-8")

def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(_bcrypt_input(password), password_hash.encode("utf-8"))

def create_access_token(subject: str, user_type: str, expires_at: datetime) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "user_type": user_type,
        "iss": GOVERNMENT_TOKEN_ISSUER,
        "aud": ACCESS_TOKEN_AUDIENCE,
        "iat": int(now.timestamp()),
        "exp": int(expires_at.timestamp()),
    }
    return jwt.encode(
        payload,
        require_setting("JWT_SECRET_KEY"),
        algorithm=settings.JWT_ALGORITHM,
    )
