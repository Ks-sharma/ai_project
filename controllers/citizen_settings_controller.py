from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from core.auth_dependencies import require_user_type
from models.citizen_settings_model import CitizenSettings
from models.principal import CurrentUser
from services.citizen_settings_service import (
    get_citizen_settings,
    reset_citizen_settings,
    save_citizen_settings,
)

router = APIRouter(prefix="/citizens/me/settings", tags=["Citizen settings"])
Citizen = Annotated[CurrentUser, Depends(require_user_type("citizen"))]


@router.get("", response_model=CitizenSettings)
def read_settings(user: Citizen):
    try:
        return get_citizen_settings(user)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Unable to load your settings right now.",
        ) from exc


@router.put("", response_model=CitizenSettings)
def put_settings(settings: CitizenSettings, user: Citizen):
    try:
        return save_citizen_settings(user, settings)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Unable to save your settings right now.",
        ) from exc


@router.delete("", response_model=CitizenSettings)
def remove_settings(user: Citizen):
    try:
        return reset_citizen_settings(user)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Unable to reset your settings right now.",
        ) from exc
