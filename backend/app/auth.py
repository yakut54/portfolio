import hmac
from datetime import datetime, timedelta, timezone

import jwt

from .config import settings


def verify_password(password: str) -> bool:
    return hmac.compare_digest(password, settings.admin_password)


def create_access_token() -> str:
    payload = {
        "sub": "admin",
        "exp": datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> bool:
    try:
        jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
        return True
    except jwt.PyJWTError:
        return False
