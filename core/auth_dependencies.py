from collections.abc import Callable

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from models.principal import CurrentUser, UserType
from services.identity_service import AuthenticationRejected, resolve_access_token

_bearer_scheme = HTTPBearer(auto_error=False)

def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme),
) -> CurrentUser:
    """Verify a bearer token and provide the same identity shape to every route."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="A valid bearer token is required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        return resolve_access_token(credentials.credentials)
    except AuthenticationRejected as exc:
        raise HTTPException(
            status_code=401,
            detail="The access token is invalid, expired, or no longer authorized.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail="Authentication is not configured. Check the project .env settings.",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Unable to verify the access token right now.",
        ) from exc

def require_user_type(*allowed_types: UserType) -> Callable:
    """Build a route dependency that enforces one or more account types."""
    def dependency(current_user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if current_user.user_type not in allowed_types:
            raise HTTPException(status_code=403, detail="You do not have permission to use this resource.")
        return current_user
    return dependency
