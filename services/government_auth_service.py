import logging
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException

from core.config import require_setting, settings
from core.security import create_access_token, verify_password
from models.auth_response import AuthenticatedResponse, AuthUserResponse
from models.government_auth_model import GovernmentLoginRequest
from repositories.government_user_repository import get_government_user

logger = logging.getLogger(__name__)

def login_government_user(data: GovernmentLoginRequest) -> dict:
    try:
        require_setting("SUPABASE_URL")
        require_setting("SUPABASE_SERVICE_ROLE_KEY")
        require_setting("JWT_SECRET_KEY")
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail="Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and JWT_SECRET_KEY in .env before using government login.",
        ) from exc

    try:
        user = get_government_user(data.employee_id.strip())
    except Exception as exc:
        logger.exception("Government user lookup failed")
        raise HTTPException(
            status_code=503,
            detail="Government login is temporarily unavailable.",
        ) from exc

    if not user or not user.get("is_active"):
        raise HTTPException(status_code=401, detail="Invalid employee ID or password")

    try:
        valid_password = verify_password(data.password, user["password_hash"])
    except (KeyError, ValueError, TypeError):
        logger.exception("Government user has an invalid password hash")
        valid_password = False

    if not valid_password:
        raise HTTPException(status_code=401, detail="Invalid employee ID or password")

    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = create_access_token(
        subject=user["employee_id"],
        user_type="government_employee",
        expires_at=expires_at,
    )
    return AuthenticatedResponse(
        status="authenticated",
        message="Logged in successfully",
        user_type="government_employee",
        user=AuthUserResponse(
            id=user["employee_id"],
            employee_id=user["employee_id"],
            full_name=user.get("full_name"),
            user_type="government_employee",
        ),
        access_token=token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    ).model_dump(exclude_none=True)
