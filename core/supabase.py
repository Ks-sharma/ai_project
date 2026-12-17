from functools import lru_cache

from supabase import Client, create_client

from core.config import require_setting


@lru_cache(maxsize=1)
def get_supabase_admin_client() -> Client:
    """Return a server-only Supabase client using the service role key."""
    return create_client(
        require_setting("SUPABASE_URL"),
        require_setting("SUPABASE_SERVICE_ROLE_KEY"),
    )
