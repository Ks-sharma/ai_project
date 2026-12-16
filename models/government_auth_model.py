from pydantic import BaseModel, Field

class GovernmentLoginRequest(BaseModel):
    employee_id: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=128)
