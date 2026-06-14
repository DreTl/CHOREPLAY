"""Admin request handlers."""
from flask import request

from app.services import admin_service
from app.utils.helpers import get_current_user
from app.utils.responses import success_response


def list_users():
    args = {
        "role": request.args.get("role"),
        "search": request.args.get("search"),
        "page": request.args.get("page"),
        "per_page": request.args.get("per_page"),
    }
    data = admin_service.list_users(args)
    return success_response("Users retrieved", data, 200)


def delete_user(user_id):
    current = get_current_user()
    admin_service.delete_user(current, user_id)
    return success_response("User deleted", {}, 200)


def activity_logs():
    args = {"page": request.args.get("page"), "per_page": request.args.get("per_page")}
    data = admin_service.activity_logs(args)
    return success_response("Activity logs retrieved", data, 200)


def system_stats():
    data = admin_service.system_stats()
    return success_response("System stats retrieved", data, 200)
