"""Misc helper utilities."""
import os
import uuid

from flask import current_app
from flask_jwt_extended import get_jwt_identity

from .exceptions import AuthError


def get_current_user():
    """Fetch the User model for the current JWT identity."""
    from app.models import User

    identity = get_jwt_identity()
    user = User.query.get(int(identity)) if identity is not None else None
    if not user:
        raise AuthError("User account no longer exists")
    return user


def allowed_file(filename: str) -> bool:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    return ext in current_app.config["ALLOWED_EXTENSIONS"]


def unique_filename(filename: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "bin"
    return f"{uuid.uuid4().hex}.{ext}"


def parse_pagination(args, default_per_page=10, max_per_page=100):
    try:
        page = max(1, int(args.get("page", 1)))
    except (TypeError, ValueError):
        page = 1
    try:
        per_page = int(args.get("per_page", default_per_page))
    except (TypeError, ValueError):
        per_page = default_per_page
    per_page = max(1, min(per_page, max_per_page))
    return page, per_page
