
from fastapi import APIRouter

from models.auth_model import (
    SignupRequest,
    LoginRequest,
    VerifyOTPRequest
)

from services.auth_service import (
    register_user,
    authenticate_user,
    verify_login_otp
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post("/signup")
def signup(data: SignupRequest):

    return register_user(data)


@router.post("/login")
def login(data: LoginRequest):

    return authenticate_user(data)


@router.post("/verify-otp")
def verify_otp_endpoint(data: VerifyOTPRequest):

    return verify_login_otp(data)
