"""Helpers for writing activity logs and notifications."""
from app.extensions import db
from app.models import ActivityLog, Notification, User
from app.utils.constants import Role


def log_activity(user_id, action, commit=False):
    entry = ActivityLog(user_id=user_id, action=action)
    db.session.add(entry)
    if commit:
        db.session.commit()
    return entry


def push_notification(recipient_id, title, message, category=None, commit=False):
    notif = Notification(
        recipient_id=recipient_id,
        title=title,
        message=message,
        category=category,
    )
    db.session.add(notif)
    if commit:
        db.session.commit()
    return notif


def _infer_activity_type(action: str) -> str:
    lower = action.lower()
    if "assigned" in lower:
        return "assigned"
    if "verified" in lower:
        return "verified"
    if "completed" in lower:
        return "completed"
    if "redeemed" in lower or "reward" in lower:
        return "reward"
    return "assigned"


def list_recent(current_user: User, limit=20) -> list[dict]:
    query = ActivityLog.query
    if current_user.role == Role.STUDENT:
        query = query.filter_by(user_id=current_user.id)
    elif current_user.role == Role.PARENT:
        child_ids = [p.user_id for p in current_user.managed_profiles]
        visible_ids = [current_user.id] + child_ids
        query = query.filter(ActivityLog.user_id.in_(visible_ids or [current_user.id]))

    logs = query.order_by(ActivityLog.timestamp.desc()).limit(limit).all()
    return [
        {
            "id": log.id,
            "type": _infer_activity_type(log.action),
            "message": log.action,
            "timestamp": log.timestamp.isoformat() if log.timestamp else None,
        }
        for log in logs
    ]

