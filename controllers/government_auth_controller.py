from fastapi import APIRouter
from models.auth_response import AuthenticatedResponse

from models.government_auth_model import GovernmentLoginRequest
from services.government_auth_service import login_government_user

router = APIRouter(prefix="/auth/government", tags=["Government authentication"])

@router.post("/login", response_model=AuthenticatedResponse)
def login(data: GovernmentLoginRequest):
    return login_government_user(data)
