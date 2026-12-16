from uuid import UUID, uuid4

from core.config import require_setting, settings
from core.supabase import get_supabase_admin_client


def get_issue_record(
    citizen_id: str,
    *,
    tracking_id: str | None = None,
    idempotency_key: str | None = None,
) -> dict | None:
    query = get_supabase_admin_client().table("issues").select("*").eq(
        "citizen_id", str(UUID(citizen_id))
    )
    if tracking_id:
        query = query.eq("tracking_id", tracking_id)
    if idempotency_key:
        query = query.eq("idempotency_key", idempotency_key)
    result = query.limit(1).execute()
    return result.data[0] if result.data else None


def list_issue_records(citizen_id: str) -> list[dict]:
    result = (
        get_supabase_admin_client()
        .table("issues")
        .select("*")
        .eq("citizen_id", str(UUID(citizen_id)))
        .order("created_at", desc=True)
        .execute()
    )
    return result.data or []


def _remove_uploaded_objects(paths: list[str]) -> None:
    if not paths:
        return
    try:
        get_supabase_admin_client().storage.from_(
            settings.SUPABASE_ISSUE_EVIDENCE_BUCKET
        ).remove(paths)
    except Exception:
        # Preserve the original failure; orphaned objects can be cleaned up
        # by comparing the private bucket against database paths.
        pass


def create_issue_record(
    record: dict,
    photos: list[dict],
    citizen_id: str,
    issue_uuid: str,
) -> dict:
    client = get_supabase_admin_client()
    bucket = settings.SUPABASE_ISSUE_EVIDENCE_BUCKET
    uploaded_paths: list[str] = []
    photo_metadata: list[dict] = []

    try:
        for photo in photos:
            object_path = (
                f"{citizen_id}/{issue_uuid}/{uuid4().hex}"
                f"{photo['extension']}"
            )
            # Register before sending: if the storage server commits but the
            # response is lost, the compensation path still knows what to try
            # removing.
            uploaded_paths.append(object_path)
            client.storage.from_(bucket).upload(
                object_path,
                photo["content"],
                file_options={
                    "content-type": photo["content_type"],
                    "upsert": "false",
                    "cache-control": "3600",
                },
            )
            photo_metadata.append(
                {
                    "name": photo["name"],
                    "content_type": photo["content_type"],
                    "size_bytes": photo["size_bytes"],
                    "storage_path": object_path,
                }
            )

        record["photos"] = photo_metadata
        try:
            result = client.table("issues").insert(record).execute()
        except Exception:
            # A concurrent request with the same idempotency key may have
            # committed first. Reuse that report and discard this request's
            # unreferenced uploads.
            existing = get_issue_record(
                citizen_id,
                idempotency_key=record["idempotency_key"],
            )
            if existing:
                _remove_uploaded_objects(uploaded_paths)
                return existing
            raise
        if result.data:
            return result.data[0]

        # Some PostgREST configurations return minimal insert responses.
        # Resolve by the idempotency key to distinguish this row from a
        # concurrent retry before deciding whether uploads belong to it.
        existing = get_issue_record(
            citizen_id,
            idempotency_key=record["idempotency_key"],
        )
        if existing and existing["id"] == record["id"]:
            return existing
        if existing:
            _remove_uploaded_objects(uploaded_paths)
            return existing
        raise RuntimeError("Supabase did not return the created report.")
    except Exception:
        _remove_uploaded_objects(uploaded_paths)
        raise


def create_photo_signed_url(storage_path: str) -> str:
    bucket = settings.SUPABASE_ISSUE_EVIDENCE_BUCKET
    response = get_supabase_admin_client().storage.from_(bucket).create_signed_url(
        storage_path,
        600,
    )
    signed_url = response.get("signedURL") or response.get("signedUrl")
    if not signed_url:
        raise RuntimeError("Supabase did not return a signed image URL.")
    if signed_url.startswith("http"):
        return signed_url
    base = require_setting("SUPABASE_URL").rstrip("/")
    return f"{base}/storage/v1{signed_url if signed_url.startswith('/') else f'/{signed_url}'}"
