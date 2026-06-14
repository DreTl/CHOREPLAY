"""Authorization decorators implementing Role-Based Access Control (RBAC)."""
from functools import wraps

from flask_jwt_extended import verify_jwt_in_request, get_jwt

from .exceptions import ForbiddenError


def role_required(*roles):
    """Require a valid JWT whose ``role`` claim is in ``roles``."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            if claims.get("role") not in roles:
                raise ForbiddenError("Access denied: requires one of roles "
                                     f"{', '.join(roles)}")
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def admin_required(fn):
    from .constants import Role
    return role_required(Role.ADMIN)(fn)


def parent_required(fn):
    from .constants import Role
    return role_required(Role.PARENT, Role.ADMIN)(fn)
