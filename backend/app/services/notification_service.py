"""Notification listing and read-state management."""
from app.extensions import db
from app.models import User, Notification
from app.utils.exceptions import NotFoundError, ForbiddenError


def list_notifications(current_user: User, only_unread=False) -> dict:
    query = Notification.query.filter_by(recipient_id=current_user.id)
    if only_unread:
        query = query.filter_by(is_read=False)
    items = query.order_by(Notification.created_at.desc()).all()
    unread = Notification.query.filter_by(recipient_id=current_user.id, is_read=False).count()
    return {
        "items": [n.to_dict() for n in items],
        "unread_count": unread,
    }


def unread_count(current_user: User) -> int:
    return Notification.query.filter_by(recipient_id=current_user.id, is_read=False).count()


def mark_read(current_user: User, notification_id: int) -> dict:
    notif = Notification.query.get(notification_id)
    if not notif:
        raise NotFoundError("Notification not found")
    if notif.recipient_id != current_user.id:
        raise ForbiddenError("You cannot modify this notification")
    notif.is_read = True
    db.session.commit()
    return notif.to_dict()


def mark_all_read(current_user: User) -> int:
    updated = (
        Notification.query.filter_by(recipient_id=current_user.id, is_read=False)
        .update({"is_read": True})
    )
    db.session.commit()
    return updated
