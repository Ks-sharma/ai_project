"""Resolve bearer tokens to one verified, role-aware application identity."""
from jose import JWTError, jwt

from core.config import require_setting, settings
from core.security import ACCESS_TOKEN_AUDIENCE, GOVERNMENT_TOKEN_ISSUER
from models.principal import CurrentUser
from repositories.citizen_auth_repository import get_citizen_for_access_token
from repositories.government_user_repository import get_active_government_employee

class AuthenticationRejected(Exception):
    """The supplied token is invalid, expired, or belongs to an inactive user."""

def _government_claims(access_token: str) -> dict | None:
    try:
        secret = require_setting("JWT_SECRET_KEY")
        return jwt.decode(
            access_token,
            secret,
            algorithms=[settings.JWT_ALGORITHM],
            issuer=GOVERNMENT_TOKEN_ISSUER,
            audience=ACCESS_TOKEN_AUDIENCE,
        )
    except (JWTError, RuntimeError):
        return None

def resolve_access_token(access_token: str) -> CurrentUser:
    """Verify a government JWT or validate a citizen token with Supabase Auth."""
    claims = _government_claims(access_token)
    if claims is not None:
        if claims.get("user_type") != "government_employee" or not claims.get("sub"):
            raise AuthenticationRejected
        employee = get_active_government_employee(str(claims["sub"]))
        if not employee:
            raise AuthenticationRejected
        return CurrentUser(
            id=employee["employee_id"],
            employee_id=employee["employee_id"],
            full_name=employee.get("full_name"),
            user_type="government_employee",
        )

    citizen = get_citizen_for_access_token(access_token)
    if not citizen:
        raise AuthenticationRejected
    metadata = getattr(citizen, "user_metadata", None) or {}
    return CurrentUser(
        id=str(citizen.id),
        email=getattr(citizen, "email", None),
        full_name=metadata.get("full_name"),
        user_type="citizen",
    )
