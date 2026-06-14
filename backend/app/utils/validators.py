"""Lightweight input validation helpers."""
import re

from .exceptions import ValidationError

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_RE = re.compile(r"^\+?[0-9\-\s()]{7,20}$")
USERNAME_RE = re.compile(r"^[A-Za-z0-9_.]{3,30}$")


def require_fields(data: dict, fields: list[str]):
    """Ensure each field is present and non-empty. Raises ValidationError."""
    if not isinstance(data, dict):
        raise ValidationError("Request body must be a JSON object")
    missing = {}
    for field in fields:
        value = data.get(field)
        if value is None or (isinstance(value, str) and not value.strip()):
            missing[field] = "This field is required"
    if missing:
        raise ValidationError("Missing required fields", errors=missing)


def validate_email(email: str):
    if not EMAIL_RE.match(email or ""):
        raise ValidationError("Invalid email address", errors={"email": "Invalid format"})


def validate_username(username: str):
    if not USERNAME_RE.match(username or ""):
        raise ValidationError(
            "Invalid username",
            errors={"username": "3-30 chars; letters, numbers, '.', '_' only"},
        )


def validate_phone(phone: str):
    if phone and not PHONE_RE.match(phone):
        raise ValidationError("Invalid phone number", errors={"phone_number": "Invalid format"})


def validate_password(password: str):
    if not password or len(password) < 6:
        raise ValidationError(
            "Password too short",
            errors={"password": "Must be at least 6 characters"},
        )


def validate_choice(value, choices, field: str):
    if value not in choices:
        raise ValidationError(
            f"Invalid value for {field}",
            errors={field: f"Must be one of: {', '.join(map(str, choices))}"},
        )
