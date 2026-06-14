"""Authentication & account business logic."""
from datetime import datetime, timezone

from flask_jwt_extended import create_access_token, create_refresh_token

from app.extensions import db
from app.models import User, StudentProfile, TokenBlocklist
from app.utils.constants import Role
from app.utils.exceptions import AuthError, ConflictError, ValidationError
from app.utils.validators import (
    require_fields, validate_email, validate_username,
    validate_password, validate_phone, validate_choice,
)
from .activity_service import log_activity


def _build_tokens(user: User):
    claims = {"role": user.role, "username": user.username}
    identity = str(user.id)
    return (
        create_access_token(identity=identity, additional_claims=claims),
        create_refresh_token(identity=identity, additional_claims=claims),
    )


def register_user(data: dict) -> dict:
    require_fields(data, ["full_name", "username", "email", "password", "role"])

    role = data["role"].lower()
    validate_choice(role, Role.REGISTERABLE, "role")
    validate_username(data["username"])
    validate_email(data["email"])
    validate_password(data["password"])
    if data.get("phone_number"):
        validate_phone(data["phone_number"])
    elif data.get("phone"):
        data["phone_number"] = data["phone"]
        validate_phone(data["phone_number"])

    if User.query.filter_by(email=data["email"].lower()).first():
        raise ConflictError("Email is already registered")
    if User.query.filter_by(username=data["username"]).first():
        raise ConflictError("Username is already taken")

    user = User(
        full_name=data["full_name"].strip(),
        username=data["username"].strip(),
        email=data["email"].strip().lower(),
        phone_number=data.get("phone_number"),
        role=role,
        avatar=data.get("avatar") or f"https://api.dicebear.com/7.x/avataaars/svg?seed={data['username'].strip()}",
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.flush()  # assign user.id

    if role == Role.STUDENT:
        parent_id = data.get("parent_id")
        parent_email = (data.get("parent_email") or "").strip().lower()
        if not parent_id and parent_email:
            parent = User.query.filter_by(email=parent_email, role=Role.PARENT).first()
            if not parent:
                raise ValidationError("No parent account found with that email")
            parent_id = parent.id

        profile = StudentProfile(
            user_id=user.id,
            parent_id=parent_id,
            age=data.get("age"),
            school=data.get("school"),
        )
        db.session.add(profile)

    log_activity(user.id, f"Registered as {role}")
    db.session.commit()

    access, refresh = _build_tokens(user)
    return {
        "user": user.to_dict(include_profile=True),
        "access_token": access,
        "refresh_token": refresh,
    }


def login_user(data: dict) -> dict:
    require_fields(data, ["email", "password"])
    user = User.query.filter_by(email=data["email"].strip().lower()).first()
    if not user or not user.check_password(data["password"]):
        raise AuthError("Invalid email or password")

    log_activity(user.id, "Logged in", commit=True)
    access, refresh = _build_tokens(user)
    return {
        "user": user.to_dict(include_profile=True),
        "access_token": access,
        "refresh_token": refresh,
    }


def refresh_access_token(user: User) -> dict:
    claims = {"role": user.role, "username": user.username}
    access = create_access_token(identity=str(user.id), additional_claims=claims)
    return {"access_token": access}


def revoke_token(jti: str, token_type: str, user_id=None):
    db.session.add(TokenBlocklist(jti=jti, token_type=token_type, user_id=user_id))
    db.session.commit()


def change_password(user: User, data: dict):
    require_fields(data, ["current_password", "new_password"])
    if not user.check_password(data["current_password"]):
        raise AuthError("Current password is incorrect")
    validate_password(data["new_password"])
    if data["current_password"] == data["new_password"]:
        raise ValidationError("New password must differ from the current password")

    user.set_password(data["new_password"])
    log_activity(user.id, "Changed password")
    db.session.commit()
