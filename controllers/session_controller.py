from fastapi import APIRouter, Depends

from core.auth_dependencies import get_current_user
from models.auth_response import AuthUserResponse
from models.principal import CurrentUser

router = APIRouter(prefix="/auth", tags=["Authentication session"])

@router.get("/me", response_model=AuthUserResponse)
def get_my_session(current_user: CurrentUser = Depends(get_current_user)):
    """Return the verified user represented by the bearer token."""
    return current_user.model_dump(exclude_none=True)
