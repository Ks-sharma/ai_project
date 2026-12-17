from datetime import datetime, timezone
from uuid import UUID

from core.supabase import get_supabase_admin_client


def get_settings_record(citizen_id: str) -> dict | None:
    result = (
        get_supabase_admin_client()
        .table("citizen_settings")
        .select("settings")
        .eq("citizen_id", str(UUID(citizen_id)))
        .limit(1)
        .execute()
    )
    return result.data[0] if result.data else None


def upsert_settings_record(citizen_id: str, settings: dict) -> dict:
    result = (
        get_supabase_admin_client()
        .table("citizen_settings")
        .upsert(
            {
                "citizen_id": str(UUID(citizen_id)),
                "settings": settings,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            },
            on_conflict="citizen_id",
        )
        .execute()
    )
    if result.data:
        return result.data[0]["settings"]

    saved = get_settings_record(citizen_id)
    if not saved:
        raise RuntimeError("Supabase did not return the saved citizen settings.")
    return saved["settings"]


def delete_settings_record(citizen_id: str) -> None:
    (
        get_supabase_admin_client()
        .table("citizen_settings")
        .delete()
        .eq("citizen_id", str(UUID(citizen_id)))
        .execute()
    )
