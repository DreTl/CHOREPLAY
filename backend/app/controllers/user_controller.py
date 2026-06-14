"""User profile, directory, children, and settings handlers."""
from flask import request

from app.services import user_service
from app.utils.helpers import get_current_user
from app.utils.responses import success_response
from app.utils.decorators import role_required
from app.utils.constants import Role


def update_profile():
    user = get_current_user()
    data = user_service.update_profile(user, request.get_json(silent=True) or {})
    return success_response("Profile updated", {"user": data}, 200)


def list_students():
    user = get_current_user()
    students = user_service.list_students(user)
    return success_response("Students retrieved", {"students": students}, 200)


def list_children():
    user = get_current_user()
    children = user_service.list_children(user)
    return success_response("Children retrieved", {"children": children}, 200)


def create_child():
    user = get_current_user()
    data = user_service.create_child(user, request.get_json(silent=True) or {})
    return success_response("Child account created", {"child": data}, 201)


def link_child():
    user = get_current_user()
    data = user_service.link_child(user, request.get_json(silent=True) or {})
    return success_response("Child linked", {"child": data}, 200)


def get_settings():
    user = get_current_user()
    data = user_service.get_settings(user)
    return success_response("Settings retrieved", {"settings": data}, 200)


def update_settings():
    user = get_current_user()
    data = user_service.update_settings(user, request.get_json(silent=True) or {})
    return success_response("Settings updated", {"settings": data}, 200)
