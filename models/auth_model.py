
from pydantic import BaseModel, EmailStr, Field


class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=100)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class VerifyOTPRequest(BaseModel):
    challenge_id: str
    otp: str = Field(pattern=r"^[0-9]{6}$")


class AuthResponse(BaseModel):
    message: str


class LoginChallengeResponse(BaseModel):
    message: str
    challenge_id: str
    expires_in: int
