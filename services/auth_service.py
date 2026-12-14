
import secrets
import logging

from fastapi import HTTPException

from core.config import settings
from core.security import (
    generate_otp,
    hash_otp,
    verify_otp
)
from core.email import send_otp_email

from repositories.auth_repository import (
    signup_user,
    login_user
)

from repositories.otp_repository import (
    save_challenge,
    get_challenge,
    update_challenge,
    delete_challenge
)


logger = logging.getLogger(__name__)


# --------------------------------------------------
# 1. USER SIGNUP
# --------------------------------------------------

def register_user(data):

    try:
        response = signup_user(
            email=str(data.email),
            password=data.password,
            full_name=data.full_name
        )

        if not response.user:
            raise HTTPException(
                status_code=400,
                detail="Signup failed"
            )

        return {
            "message": "Account created successfully. Please verify your email.",
            "email_confirmation_required": response.session is None
        }

    except HTTPException:
        raise

    except Exception as e:

        logger.exception("User signup failed")

        raise HTTPException(
            status_code=400,
            detail="Unable to create account. Check your details."
        )


# --------------------------------------------------
# 2. USER LOGIN - EMAIL AND PASSWORD
# --------------------------------------------------

def authenticate_user(data):

    try:
        response = login_user(
            email=str(data.email),
            password=data.password
        )

        session = response.session

        if not response.user or not session:

            raise HTTPException(
                status_code=401,
                detail="Invalid credentials or email not verified"
            )

        # Generate OTP

        otp = generate_otp()

        challenge_id = secrets.token_urlsafe(32)

        expiry_seconds = (
            settings.OTP_EXPIRE_MINUTES * 60
        )

        # Store temporary authentication information

        challenge_data = {
            "email": str(data.email),

            "otp_hash": hash_otp(
                otp,
                challenge_id
            ),

            "attempts": 0,

            "access_token": session.access_token,

            "refresh_token": session.refresh_token,

            "token_type": session.token_type,

            "expires_in": session.expires_in,

            "expires_at": session.expires_at
        }

        save_challenge(
            challenge_id,
            challenge_data,
            expiry_seconds
        )

        # Send OTP to user's email

        try:

            send_otp_email(
                receiver_email=str(data.email),
                otp=otp
            )

        except Exception:

            delete_challenge(challenge_id)

            logger.exception("OTP email sending failed")

            raise HTTPException(
                status_code=503,
                detail="Unable to send OTP email. Please try again."
            )

        return {
            "message": "OTP sent successfully",
            "challenge_id": challenge_id,
            "expires_in": expiry_seconds
        }

    except HTTPException:
        raise

    except Exception:

        logger.exception("User login failed")

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )


# --------------------------------------------------
# 3. VERIFY EMAIL OTP
# --------------------------------------------------

def verify_login_otp(data):

    challenge = get_challenge(
        data.challenge_id
    )

    if not challenge:

        raise HTTPException(
            status_code=400,
            detail="OTP expired or invalid challenge"
        )

    # Check maximum OTP attempts

    if challenge["attempts"] >= settings.OTP_MAX_ATTEMPTS:

        delete_challenge(data.challenge_id)

        raise HTTPException(
            status_code=429,
            detail="Maximum OTP attempts exceeded"
        )

    # Verify OTP

    is_valid = verify_otp(
        entered_otp=data.otp,
        stored_hash=challenge["otp_hash"],
        challenge_id=data.challenge_id
    )

    if not is_valid:

        challenge["attempts"] += 1

        remaining_seconds = (
            settings.OTP_EXPIRE_MINUTES * 60
        )

        update_challenge(
            data.challenge_id,
            challenge,
            remaining_seconds
        )

        if challenge["attempts"] >= settings.OTP_MAX_ATTEMPTS:

            delete_challenge(data.challenge_id)

            raise HTTPException(
                status_code=429,
                detail="Maximum OTP attempts exceeded"
            )

        raise HTTPException(
            status_code=400,
            detail="Incorrect OTP"
        )

    # OTP successfully verified

    result = {
        "message": "Logged in successfully!",

        "access_token": challenge["access_token"],

        "refresh_token": challenge["refresh_token"],

        "token_type": challenge["token_type"],

        "expires_in": challenge["expires_in"]
    }

    # Delete OTP challenge after successful verification

    delete_challenge(data.challenge_id)

    return result
