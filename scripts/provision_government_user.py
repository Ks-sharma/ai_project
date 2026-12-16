"""Create a government login without requiring an email address.

Run: python -m scripts.provision_government_user
"""
from getpass import getpass

from supabase import create_client

from core.config import require_setting
from core.security import hash_password

def main() -> None:
    try:
        service_role_key = require_setting("SUPABASE_SERVICE_ROLE_KEY")
        supabase_url = require_setting("SUPABASE_URL")
    except RuntimeError as exc:
        raise SystemExit(f"{exc}. Copy .env.example to .env and configure it first.") from exc

    employee_id = input("Employee ID: ").strip()
    full_name = input("Employee full name: ").strip()
    if not employee_id or not full_name:
        raise SystemExit("Employee ID and full name are required.")

    password = getpass("Password (8-128 characters): ")
    if not 8 <= len(password) <= 128:
        raise SystemExit("Password must be between 8 and 128 characters.")
    if password != getpass("Confirm password: "):
        raise SystemExit("Passwords did not match.")

    admin = create_client(supabase_url, service_role_key)
    existing = (
        admin.table("government_users")
        .select("employee_id")
        .eq("employee_id", employee_id)
        .limit(1)
        .execute()
    )
    if existing.data:
        raise SystemExit("That employee ID already exists.")

    admin.table("government_users").insert({
        "employee_id": employee_id,
        "full_name": full_name,
        "password_hash": hash_password(password),
        "is_active": True,
    }).execute()
    print(f"Provisioned government user {employee_id}.")

if __name__ == "__main__":
    main()
