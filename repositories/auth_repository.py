
from supabase import create_client

from core.config import settings


def signup_user(
    email: str,
    password: str,
    full_name: str
):
    """
    Register a new user using Supabase Auth.
    """

    client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )

    response = client.auth.sign_up({
        "email": email,
        "password": password,
        "options": {
            "data": {
                "full_name": full_name
            }
        }
    })

    return response


def login_user(
    email: str,
    password: str
):
    """
    Authenticate user using email and password.
    """

    client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )

    response = client.auth.sign_in_with_password({
        "email": email,
        "password": password
    })

    return response
