"""Notification request handlers."""
from flask import request

from app.services import notification_service
from app.utils.helpers import get_current_user
from app.utils.responses import success_response


def list_notifications():
    user = get_current_user()
    only_unread = request.args.get("unread", "false").lower() == "true"
    data = notification_service.list_notifications(user, only_unread)
    return success_response("Notifications retrieved", data, 200)


def unread_count():
    user = get_current_user()
    count = notification_service.unread_count(user)
    return success_response("Unread count", {"unread_count": count}, 200)


def mark_read(notification_id):
    user = get_current_user()
    data = notification_service.mark_read(user, notification_id)
    return success_response("Notification marked as read", {"notification": data}, 200)


def mark_all_read():
    user = get_current_user()
    updated = notification_service.mark_all_read(user)
    return success_response("All notifications marked as read", {"updated": updated}, 200)
