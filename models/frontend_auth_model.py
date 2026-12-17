from typing import Literal

from pydantic import BaseModel, EmailStr, Field, TypeAdapter, ValidationError, model_validator

class FrontendLoginRequest(BaseModel):
    """Payload accepted by the frontend's existing POST /auth/login call."""

    email: str | None = Field(default=None, max_length=320)
    employee_id: str | None = Field(default=None, min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=128)
    requested_role: Literal["citizen", "government"]

    @model_validator(mode="after")
    def validate_identifier_for_role(self):
        if self.requested_role == "citizen":
            if not self.email:
                raise ValueError("A citizen login requires an email address.")
            try:
                TypeAdapter(EmailStr).validate_python(self.email)
            except ValidationError as exc:
                raise ValueError("Enter a valid citizen email address.") from exc
        elif not self.employee_id:
            raise ValueError("A government login requires an employee ID.")
        return self
