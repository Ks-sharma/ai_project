import hashlib
import logging
import secrets

from fastapi import HTTPException
from supabase_auth.errors import AuthApiError

from core.config import require_setting, settings
from core.email import send_login_otp
from models.auth_response import (
    AuthenticatedResponse,
    AuthUserResponse,
    OTPChallengeResponse,
    SignupResponse,
)
from models.citizen_auth_model import (
    CitizenLoginRequest,
    CitizenOTPVerifyRequest,
    CitizenSignupRequest,
)
from repositories.citizen_auth_repository import create_citizen, authenticate_citizen
from repositories.otp_repository import (
    allow_otp_send,
    consume_challenge,
    delete_challenge,
    save_challenge,
)

logger = logging.getLogger(__name__)

def _hash_otp(challenge_id: str, otp: str) -> str:
    return hashlib.sha256(f"{challenge_id}:{otp}".encode("utf-8")).hexdigest()

def signup_citizen(data: CitizenSignupRequest) -> dict:
    try:
        require_setting("SUPABASE_URL")
        require_setting("SUPABASE_KEY")
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail="Configure SUPABASE_URL and SUPABASE_KEY in .env before using citizen authentication.",
        ) from exc

    try:
        result = create_citizen(
            email=str(data.email).strip().lower(),
            password=data.password,
            full_name=data.full_name.strip(),
            phone=data.phone,
        )
    except Exception as exc:
        logger.exception("Citizen signup failed")
        if isinstance(exc, AuthApiError) and exc.status == 429:
            raise HTTPException(
                status_code=429,
                detail="Too many signup attempts. Please try again later.",
            ) from exc
        if isinstance(exc, AuthApiError) and exc.status in (400, 409, 422):
            raise HTTPException(
                status_code=400,
                detail="Unable to create the account. Check the email and password, or try logging in.",
            ) from exc
        raise HTTPException(
            status_code=503,
            detail="Citizen signup is temporarily unavailable. Please try again later.",
        ) from exc

    if not result.user:
        raise HTTPException(status_code=400, detail="Unable to create the account.")

    confirmation_required = result.session is None
    return SignupResponse(
        status="confirmation_required" if confirmation_required else "created",
        message=(
            "Account created. Check your email to confirm your address."
            if confirmation_required
            else "Account created successfully."
        ),
        email=str(data.email).strip().lower(),
        email_confirmation_required=confirmation_required,
    ).model_dump()

def login_citizen(data: CitizenLoginRequest) -> dict:
    try:
        require_setting("SUPABASE_URL")
        require_setting("SUPABASE_KEY")
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail="Configure SUPABASE_URL and SUPABASE_KEY in .env before using citizen authentication.",
        ) from exc

    try:
        result = authenticate_citizen(
            email=str(data.email).strip().lower(),
            password=data.password,
        )
    except Exception as exc:
        logger.info("Citizen login was rejected")
        if isinstance(exc, AuthApiError) and exc.status in (400, 401):
            if getattr(exc, "code", None) == "email_not_confirmed":
                raise HTTPException(
                    status_code=401,
                    detail="Confirm your email address before logging in.",
                ) from exc
            raise HTTPException(status_code=401, detail="Invalid email or password") from exc
        if isinstance(exc, AuthApiError) and exc.status == 429:
            raise HTTPException(
                status_code=429,
                detail="Too many login attempts. Please try again later.",
            ) from exc
        logger.exception("Citizen authentication provider is unavailable")
        raise HTTPException(
            status_code=503,
            detail="Citizen login is temporarily unavailable. Please try again later.",
        ) from exc

    if not result.user or not result.session:
        raise HTTPException(
            status_code=401,
            detail="Login could not be completed. Confirm your email if required, then try again.",
        )

    normalized_email = str(data.email).strip().lower()
    email_key = hashlib.sha256(normalized_email.encode("utf-8")).hexdigest()
    try:
        allowed, retry_after = allow_otp_send(
            email_key,
            settings.OTP_SEND_LIMIT,
            settings.OTP_SEND_WINDOW_SECONDS,
        )
    except Exception as exc:
        logger.exception("OTP send rate limiter is unavailable")
        raise HTTPException(
            status_code=503,
            detail="Login verification is temporarily unavailable.",
        ) from exc
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="Too many login codes requested. Please try again later.",
            headers={"Retry-After": str(retry_after)},
        )

    otp = f"{secrets.randbelow(1_000_000):06d}"
    challenge_id = secrets.token_urlsafe(32)
    expiry_seconds = settings.OTP_EXPIRE_MINUTES * 60
    session = result.session
    challenge = {
        "otp_hash": _hash_otp(challenge_id, otp),
        "attempts": 0,
        "access_token": session.access_token,
        "refresh_token": session.refresh_token or "",
        "token_type": session.token_type or "bearer",
        "expires_in": session.expires_in or 0,
        "user_id": str(result.user.id),
        "email": normalized_email,
        "full_name": (getattr(result.user, "user_metadata", None) or {}).get("full_name", ""),
    }

    try:
        save_challenge(challenge_id, challenge, expiry_seconds)
    except Exception as exc:
        logger.exception("Unable to save OTP challenge")
        raise HTTPException(status_code=503, detail="Login verification is temporarily unavailable.") from exc

    try:
        send_login_otp(normalized_email, otp)
    except Exception as exc:
        try:
            delete_challenge(challenge_id)
        except Exception:
            logger.exception("Unable to remove OTP challenge after email failure")
        logger.exception("OTP email delivery failed")
        raise HTTPException(status_code=503, detail="Unable to send the login code. Please try again.") from exc

    return OTPChallengeResponse(
        message="A verification code was sent to your email.",
        challenge_id=challenge_id,
        expires_in=expiry_seconds,
    ).model_dump()

def verify_citizen_otp(data: CitizenOTPVerifyRequest) -> dict:
    try:
        result = consume_challenge(
            data.challenge_id,
            _hash_otp(data.challenge_id, data.otp),
            settings.OTP_MAX_ATTEMPTS,
        )
    except Exception as exc:
        logger.exception("OTP challenge verification failed")
        raise HTTPException(status_code=503, detail="Login verification is temporarily unavailable.") from exc

    status = int(result[0]) if result else 0
    if status == 0:
        raise HTTPException(status_code=400, detail="OTP expired or challenge is invalid.")
    if status == 2:
        raise HTTPException(status_code=429, detail="Maximum OTP attempts exceeded.")
    if status == 3:
        raise HTTPException(status_code=400, detail="Incorrect verification code.")

    _, access_token, refresh_token, token_type, expires_in, user_id, email, full_name = result
    return AuthenticatedResponse(
        message="Logged in successfully.",
        user_type="citizen",
        user=AuthUserResponse(
            id=user_id,
            email=email,
            full_name=full_name or None,
            user_type="citizen",
        ),
        access_token=access_token,
        refresh_token=refresh_token or None,
        token_type="bearer",
        expires_in=int(expires_in),
    ).model_dump(exclude_none=True)
