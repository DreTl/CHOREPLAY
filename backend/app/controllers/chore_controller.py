"""Chore request handlers."""
from flask import request

from app.services import chore_service
from app.utils.helpers import get_current_user, parse_pagination
from app.utils.responses import success_response
from app.utils.validators import require_fields


def list_chores():
    user = get_current_user()
    page, per_page = parse_pagination(request.args)
    filters = {
        "status": request.args.get("status"),
        "assigned_to": request.args.get("assigned_to", type=int),
        "search": request.args.get("search"),
    }
    data = chore_service.list_chores(user, filters, page, per_page)
    return success_response("Chores retrieved", data, 200)


def get_chore(chore_id):
    user = get_current_user()
    data = chore_service.get_chore(user, chore_id)
    return success_response("Chore retrieved", {"chore": data}, 200)


def create_chore():
    user = get_current_user()
    data = chore_service.create_chore(user, request.get_json(silent=True) or {})
    return success_response("Chore created", {"chore": data}, 201)


def update_chore(chore_id):
    user = get_current_user()
    data = chore_service.update_chore(user, chore_id, request.get_json(silent=True) or {})
    return success_response("Chore updated", {"chore": data}, 200)


def delete_chore(chore_id):
    user = get_current_user()
    chore_service.delete_chore(user, chore_id)
    return success_response("Chore deleted", {}, 200)


def change_status(chore_id):
    user = get_current_user()
    body = request.get_json(silent=True) or {}
    require_fields(body, ["status"])
    data = chore_service.change_status(user, chore_id, body["status"])
    return success_response("Chore status updated", data, 200)
