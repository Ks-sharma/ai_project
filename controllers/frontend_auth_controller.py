"""Compatibility routes for the current frontend API contract."""
from fastapi import APIRouter

from models.auth_response import AuthenticatedResponse, OTPChallengeResponse, SignupResponse
from models.citizen_auth_model import (
    CitizenLoginRequest,
    CitizenOTPVerifyRequest,
    CitizenSignupRequest,
)
from models.frontend_auth_model import FrontendLoginRequest
from models.government_auth_model import GovernmentLoginRequest
from services.citizen_auth_service import (
    login_citizen,
    signup_citizen,
    verify_citizen_otp,
)
from services.government_auth_service import login_government_user

router = APIRouter(prefix="/auth", tags=["Frontend authentication contract"])

@router.post(
    "/login",
    response_model=OTPChallengeResponse | AuthenticatedResponse,
)
def frontend_login(data: FrontendLoginRequest):
    # The requested role only selects a login flow. Government access is still
    # granted only after the employee ID is found active and its password matches.
    if data.requested_role == "citizen":
        return login_citizen(
            CitizenLoginRequest(email=data.email, password=data.password)
        )

    return login_government_user(
        GovernmentLoginRequest(
            employee_id=data.employee_id.strip(),
            password=data.password,
        )
    )

@router.post("/register", response_model=SignupResponse)
def frontend_register(
    data: CitizenSignupRequest,
):
    return signup_citizen(data)


@router.post("/verify-otp", response_model=AuthenticatedResponse)
def frontend_verify_otp(data: CitizenOTPVerifyRequest):
    return verify_citizen_otp(data)
