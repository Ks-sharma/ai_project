from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class IssuePhotoResponse(BaseModel):
    name: str
    content_type: str
    size_bytes: int
    url: str | None = None


class IssueLocationResponse(BaseModel):
    street_address: str
    locality: str
    landmark: str | None = None
    city: str
    pin_code: str
    coordinates: dict[str, float] | None = None


class IssueResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    tracking_id: str
    title: str
    category: str
    description: str
    status: str
    location: str
    location_details: IssueLocationResponse
    photos: list[IssuePhotoResponse]
    submitted_at: datetime
    timeline: list[dict[str, Any]]
