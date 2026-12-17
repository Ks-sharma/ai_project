from supabase import create_client
from supabase_auth.errors import AuthApiError

from core.config import require_setting

def _auth_client():
    return create_client(
        require_setting("SUPABASE_URL"),
        require_setting("SUPABASE_KEY"),
    )

def create_citizen(
    email: str,
    password: str,
    full_name: str,
    phone: str | None = None,
):
    return _auth_client().auth.sign_up({
        "email": email,
        "password": password,
        "options": {
            "data": {
                "full_name": full_name,
                "account_type": "citizen",
                **({"phone": phone} if phone else {}),
            }
        },
    })

def authenticate_citizen(email: str, password: str):
    return _auth_client().auth.sign_in_with_password({
        "email": email,
        "password": password,
    })

def get_citizen_for_access_token(access_token: str):
    """Ask Supabase Auth to validate a citizen bearer token."""
    try:
        response = _auth_client().auth.get_user(access_token)
    except AuthApiError as exc:
        if getattr(exc, "status", None) in (400, 401, 403):
            return None
        raise
    return response.user
