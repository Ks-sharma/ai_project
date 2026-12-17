from pydantic import BaseModel, EmailStr, Field

class CitizenSignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=100)
    phone: str | None = Field(
        default=None,
        min_length=8,
        max_length=16,
        pattern=r"^\+[1-9][0-9]{7,14}$",
    )

class CitizenLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

class CitizenOTPVerifyRequest(BaseModel):
    challenge_id: str = Field(min_length=20, max_length=200)
    otp: str = Field(pattern=r"^[0-9]{6}$")
