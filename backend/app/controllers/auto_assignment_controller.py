"""Auto assignment request handlers."""
from flask import request

from app.services import auto_assignment_service
from app.utils.helpers import get_current_user, parse_pagination
from app.utils.responses import success_response


def generate():
    user = get_current_user()
    data = auto_assignment_service.generate_assignments(user, manual=True)
    return success_response("Assignments generated", data, 201)


def get_history():
    user = get_current_user()
    page, per_page = parse_pagination(request.args)
    data = auto_assignment_service.get_history(user, page, per_page)
    return success_response("Assignment history retrieved", data, 200)


def get_settings():
    user = get_current_user()
    data = auto_assignment_service.get_settings(user)
    return success_response("Settings retrieved", data, 200)


def update_settings():
    user = get_current_user()
    data = auto_assignment_service.update_settings(user, request.get_json(silent=True) or {})
    return success_response("Settings updated", data, 200)


def toggle():
    user = get_current_user()
    body = request.get_json(silent=True) or {}
    enabled = body.get("enabled") if "enabled" in body else None
    data = auto_assignment_service.toggle_automation(user, enabled)
    return success_response("Automation toggled", data, 200)


def get_templates():
    user = get_current_user()
    data = auto_assignment_service.list_templates(user)
    return success_response("Templates retrieved", {"templates": data}, 200)


def get_analytics():
    user = get_current_user()
    data = auto_assignment_service.get_analytics(user)
    return success_response("Auto assignment analytics retrieved", data, 200)


def get_student_tasks():
    user = get_current_user()
    data = auto_assignment_service.get_student_auto_tasks(user)
    return success_response("Auto-assigned tasks retrieved", data, 200)


def create_template():
    user = get_current_user()
    data = auto_assignment_service.create_template(user, request.get_json(silent=True) or {})
    return success_response("Template created", {"template": data}, 201)


def update_template(template_id):
    user = get_current_user()
    data = auto_assignment_service.update_template(user, template_id, request.get_json(silent=True) or {})
    return success_response("Template updated", {"template": data}, 200)


def delete_template(template_id):
    user = get_current_user()
    auto_assignment_service.delete_template(user, template_id)
    return success_response("Template deleted", {}, 200)


def get_preferences():
    user = get_current_user()
    data = auto_assignment_service.get_student_preferences(user)
    return success_response("Preferences retrieved", {"preferences": data}, 200)


def update_preferences():
    user = get_current_user()
    data = auto_assignment_service.update_student_preferences(user, request.get_json(silent=True) or {})
    return success_response("Preferences updated", {"preferences": data}, 200)
