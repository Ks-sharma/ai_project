from fastapi import APIRouter
from models.auth_response import AuthenticatedResponse, OTPChallengeResponse, SignupResponse

from models.citizen_auth_model import (
    CitizenLoginRequest,
    CitizenOTPVerifyRequest,
    CitizenSignupRequest,
)
from services.citizen_auth_service import (
    login_citizen,
    signup_citizen,
    verify_citizen_otp,
)

router = APIRouter(prefix="/auth/citizens", tags=["Citizen authentication"])

@router.post("/signup", response_model=SignupResponse)
def signup(data: CitizenSignupRequest):
    return signup_citizen(data)

@router.post("/login", response_model=OTPChallengeResponse)
def login(data: CitizenLoginRequest):
    return login_citizen(data)

@router.post("/verify-otp", response_model=AuthenticatedResponse)
def verify_otp(data: CitizenOTPVerifyRequest):
    return verify_citizen_otp(data)
