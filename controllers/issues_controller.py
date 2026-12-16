from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, UploadFile

from core.auth_dependencies import require_user_type
from models.issue_model import IssueResponse
from models.principal import CurrentUser
from services.issue_service import (
    IdempotencyConflictError,
    IssueValidationError,
    get_citizen_issue,
    list_citizen_issues,
    submit_citizen_issue,
)

router = APIRouter(prefix="/issues", tags=["Citizen issues"])
Citizen = Annotated[CurrentUser, Depends(require_user_type("citizen"))]


@router.post("", response_model=IssueResponse, status_code=201)
async def create_issue(
    user: Citizen,
    idempotency_key: Annotated[str, Header(alias="Idempotency-Key")],
    title: Annotated[str, Form()],
    category: Annotated[str, Form()],
    description: Annotated[str, Form()],
    street_address: Annotated[str, Form()],
    locality: Annotated[str, Form()],
    city: Annotated[str, Form()],
    pin_code: Annotated[str, Form()],
    landmark: Annotated[str | None, Form()] = None,
    photos: Annotated[list[UploadFile], File()] = [],
):
    try:
        return await submit_citizen_issue(
            user=user,
            idempotency_key=idempotency_key,
            title=title,
            category=category,
            description=description,
            street_address=street_address,
            locality=locality,
            landmark=landmark,
            city=city,
            pin_code=pin_code,
            photos=photos,
        )
    except IssueValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except IdempotencyConflictError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail="Issue reporting storage is not configured. Check the Supabase server settings.",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="The report could not be saved. Please retry with the same submission; duplicate reports are prevented.",
        ) from exc


@router.get("", response_model=list[IssueResponse])
def get_my_issues(user: Citizen):
    try:
        return list_citizen_issues(user)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail="Issue storage is not configured. Check the Supabase server settings.",
        ) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Unable to load your reports.") from exc


@router.get("/{tracking_id}", response_model=IssueResponse)
def get_issue(tracking_id: str, user: Citizen):
    try:
        issue = get_citizen_issue(user, tracking_id)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail="Issue storage is not configured. Check the Supabase server settings.",
        ) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Unable to load this report.") from exc
    if not issue:
        raise HTTPException(status_code=404, detail="Report not found.")
    return issue
