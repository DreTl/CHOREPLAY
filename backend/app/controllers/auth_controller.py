"""Auth request handlers. Return (body, status) envelopes."""
from flask import request
from flask_jwt_extended import get_jwt

from app.services import auth_service
from app.utils.helpers import get_current_user
from app.utils.responses import success_response


def register():
    result = auth_service.register_user(request.get_json(silent=True) or {})
    return success_response("Registration successful", result, 201)


def login():
    result = auth_service.login_user(request.get_json(silent=True) or {})
    return success_response("Login successful", result, 200)


def refresh():
    user = get_current_user()
    result = auth_service.refresh_access_token(user)
    return success_response("Token refreshed", result, 200)


def logout():
    claims = get_jwt()
    auth_service.revoke_token(claims["jti"], claims.get("type"), claims.get("sub"))
    return success_response("Successfully logged out", {}, 200)


def change_password():
    user = get_current_user()
    auth_service.change_password(user, request.get_json(silent=True) or {})
    return success_response("Password changed successfully", {}, 200)


def me():
    user = get_current_user()
    return success_response("Current user", {"user": user.to_dict(include_profile=True)}, 200)
