from typing import Literal

from pydantic import BaseModel, EmailStr

from models.principal import UserType

class AuthUserResponse(BaseModel):
    id: str
    user_type: UserType
    email: EmailStr | None = None
    employee_id: str | None = None
    full_name: str | None = None

class SignupResponse(BaseModel):
    status: Literal["created", "confirmation_required"]
    message: str
    user_type: Literal["citizen"] = "citizen"
    email: EmailStr
    email_confirmation_required: bool

class OTPChallengeResponse(BaseModel):
    status: Literal["otp_required"] = "otp_required"
    message: str
    user_type: Literal["citizen"] = "citizen"
    challenge_id: str
    expires_in: int

class AuthenticatedResponse(BaseModel):
    status: Literal["authenticated"] = "authenticated"
    message: str
    user_type: UserType
    user: AuthUserResponse
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_in: int
    refresh_token: str | None = None
