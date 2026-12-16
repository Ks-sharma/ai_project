from supabase import create_client

from core.config import require_setting

def get_government_user(employee_id: str) -> dict | None:
    """Fetch an active-state and password-hash record using the server-only key."""
    client = create_client(
        require_setting("SUPABASE_URL"),
        require_setting("SUPABASE_SERVICE_ROLE_KEY"),
    )
    response = (
        client.table("government_users")
        .select("employee_id,full_name,password_hash,is_active")
        .eq("employee_id", employee_id)
        .limit(1)
        .execute()
    )
    rows = response.data or []
    return rows[0] if rows else None

def get_active_government_employee(employee_id: str) -> dict | None:
    """Return only non-secret fields for an active employee identity."""
    client = create_client(
        require_setting("SUPABASE_URL"),
        require_setting("SUPABASE_SERVICE_ROLE_KEY"),
    )
    response = (
        client.table("government_users")
        .select("employee_id,full_name,is_active")
        .eq("employee_id", employee_id)
        .eq("is_active", True)
        .limit(1)
        .execute()
    )
    rows = response.data or []
    return rows[0] if rows else None
