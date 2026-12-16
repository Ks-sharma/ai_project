import hashlib
import json
import re
import uuid
from datetime import datetime, timezone
from pathlib import PurePath

from fastapi import UploadFile
from starlette.concurrency import run_in_threadpool

from models.principal import CurrentUser
from repositories.issue_repository import (
    create_issue_record,
    create_photo_signed_url,
    get_issue_record,
    list_issue_records,
)

MAX_PHOTOS = 5
MAX_PHOTO_BYTES = 5 * 1024 * 1024
ALLOWED_CATEGORIES = {
    "Roads & Potholes",
    "Street Lighting",
    "Sanitation",
    "Drainage & Water",
    "Public Safety",
    "Parks & Public Spaces",
    "Other",
}
IMAGE_SIGNATURES = {
    "image/jpeg": lambda data: data.startswith(b"\xff\xd8\xff"),
    "image/png": lambda data: data.startswith(b"\x89PNG\r\n\x1a\n"),
    "image/webp": lambda data: (
        len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    ),
}
EXTENSIONS = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
PIN_CODE_PATTERN = re.compile(r"^[0-9]{6}$")


class IssueValidationError(ValueError):
    pass


class IdempotencyConflictError(ValueError):
    pass


def _clean_required(value: str, label: str, minimum: int, maximum: int) -> str:
    cleaned = value.strip()
    if not minimum <= len(cleaned) <= maximum:
        raise IssueValidationError(
            f"{label} must be between {minimum} and {maximum} characters."
        )
    return cleaned


async def _read_and_validate_photos(photos: list[UploadFile]) -> list[dict]:
    if len(photos) > MAX_PHOTOS:
        raise IssueValidationError(f"You can attach at most {MAX_PHOTOS} photos.")

    prepared = []
    for photo in photos:
        raw_name = (photo.filename or "photo").replace("\\", "/")
        original_name = PurePath(raw_name).name.strip()
        if not original_name:
            original_name = "photo"

        content = await photo.read(MAX_PHOTO_BYTES + 1)
        if not content:
            raise IssueValidationError(f'"{original_name}" is empty.')
        if len(content) > MAX_PHOTO_BYTES:
            raise IssueValidationError(f'"{original_name}" exceeds the 5 MB limit.')

        detected_type = next(
            (
                mime_type
                for mime_type, signature_check in IMAGE_SIGNATURES.items()
                if signature_check(content)
            ),
            None,
        )
        if not detected_type or photo.content_type != detected_type:
            raise IssueValidationError(
                f'"{original_name}" is not a valid JPEG, PNG, or WEBP image.'
            )

        prepared.append(
            {
                "name": original_name[:255],
                "content_type": detected_type,
                "size_bytes": len(content),
                "extension": EXTENSIONS[detected_type],
                "content": content,
            }
        )
    return prepared


def _format_location(issue: dict) -> str:
    parts = [
        issue["street_address"],
        issue["locality"],
        f'Near {issue["landmark"]}' if issue.get("landmark") else None,
        issue["city"],
        issue["pin_code"],
    ]
    return ", ".join(part for part in parts if part)


def _response(row: dict, *, include_photo_urls: bool = False) -> dict:
    location_details = {
        "street_address": row["street_address"],
        "locality": row["locality"],
        "landmark": row.get("landmark"),
        "city": row["city"],
        "pin_code": row["pin_code"],
        "coordinates": None,
    }
    photos = []
    for photo in row.get("photos") or []:
        photos.append(
            {
                "name": photo["name"],
                "content_type": photo["content_type"],
                "size_bytes": photo["size_bytes"],
                "url": (
                    create_photo_signed_url(photo["storage_path"])
                    if include_photo_urls
                    else None
                ),
            }
        )
    return {
        "id": row["tracking_id"],
        "tracking_id": row["tracking_id"],
        "title": row["title"],
        "category": row["category"],
        "description": row["description"],
        "status": row["status"],
        "location": _format_location(row),
        "location_details": location_details,
        "photos": photos,
        "submitted_at": row["created_at"],
        "timeline": row.get("timeline") or [],
    }


async def submit_citizen_issue(
    *,
    user: CurrentUser,
    idempotency_key: str,
    title: str,
    category: str,
    description: str,
    street_address: str,
    locality: str,
    landmark: str | None,
    city: str,
    pin_code: str,
    photos: list[UploadFile],
) -> dict:
    title = _clean_required(title, "Issue title", 5, 160)
    description = _clean_required(description, "Description", 20, 5000)
    street_address = _clean_required(street_address, "Street address", 3, 300)
    locality = _clean_required(locality, "Area or locality", 2, 160)
    city = _clean_required(city, "City", 2, 120)
    pin_code = pin_code.strip()
    if not PIN_CODE_PATTERN.fullmatch(pin_code):
        raise IssueValidationError("Enter a valid 6-digit PIN code.")
    if category not in ALLOWED_CATEGORIES:
        raise IssueValidationError("Select a valid issue category.")
    landmark = landmark.strip() if landmark else None
    if landmark and len(landmark) > 200:
        raise IssueValidationError("Landmark must be 200 characters or fewer.")
    try:
        idempotency_key = str(uuid.UUID(idempotency_key))
    except (ValueError, TypeError, AttributeError) as exc:
        raise IssueValidationError("A valid submission key is required.") from exc

    prepared_photos = await _read_and_validate_photos(photos)
    request_fingerprint = hashlib.sha256(
        json.dumps(
            {
                "title": title,
                "category": category,
                "description": description,
                "street_address": street_address,
                "locality": locality,
                "landmark": landmark,
                "city": city,
                "pin_code": pin_code,
                "photos": [
                    {
                        "name": photo["name"],
                        "content_type": photo["content_type"],
                        "sha256": hashlib.sha256(photo["content"]).hexdigest(),
                    }
                    for photo in prepared_photos
                ],
            },
            sort_keys=True,
            separators=(",", ":"),
        ).encode("utf-8")
    ).hexdigest()

    existing = await run_in_threadpool(
        get_issue_record,
        user.id,
        idempotency_key=idempotency_key,
    )
    if existing:
        if existing["request_hash"] != request_fingerprint:
            raise IdempotencyConflictError(
                "This submission key was already used for different report data. Start a new report."
            )
        return _response(existing)

    now = datetime.now(timezone.utc)
    report_uuid = uuid.uuid4()
    tracking_id = f"CL-{report_uuid.hex[:16].upper()}"
    activity = {
        "stage": "Reported",
        "date": now.isoformat(),
        "note": "Report submitted.",
        "state": "completed",
        "completed": True,
    }
    record = {
        "id": str(report_uuid),
        "tracking_id": tracking_id,
        "idempotency_key": idempotency_key,
        "request_hash": request_fingerprint,
        "citizen_id": user.id,
        "title": title,
        "category": category,
        "description": description,
        "street_address": street_address,
        "locality": locality,
        "landmark": landmark,
        "city": city,
        "pin_code": pin_code,
        "status": "reported",
        "created_at": now.isoformat(),
        "timeline": [activity],
    }

    created = await run_in_threadpool(
        create_issue_record,
        record,
        prepared_photos,
        user.id,
        str(report_uuid),
    )
    if created["request_hash"] != request_fingerprint:
        raise IdempotencyConflictError(
            "This submission key was already used for different report data. Start a new report."
        )
    return _response(created)


def list_citizen_issues(user: CurrentUser) -> list[dict]:
    return [_response(row) for row in list_issue_records(user.id)]


def get_citizen_issue(user: CurrentUser, tracking_id: str) -> dict | None:
    row = get_issue_record(user.id, tracking_id=tracking_id)
    return _response(row, include_photo_urls=True) if row else None
