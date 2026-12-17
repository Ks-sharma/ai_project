from typing import Literal

from pydantic import BaseModel

UserType = Literal["citizen", "government_employee"]

class CurrentUser(BaseModel):
    id: str
    user_type: UserType
    email: str | None = None
    employee_id: str | None = None
    full_name: str | None = None
