"""Administrator-only operations."""
from datetime import datetime, timedelta, timezone

from app.extensions import db
from app.models import User, Chore, ActivityLog
from app.utils.constants import Role, ChoreStatus
from app.utils.exceptions import NotFoundError, ValidationError
from app.utils.helpers import parse_pagination
from .activity_service import log_activity


def list_users(args) -> dict:
    query = User.query
    if args.get("role"):
        query = query.filter_by(role=args["role"])
    if args.get("search"):
        term = f"%{args['search']}%"
        query = query.filter(db.or_(User.full_name.ilike(term), User.email.ilike(term)))

    page, per_page = parse_pagination(args)
    pagination = query.order_by(User.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    return {
        "items": [u.to_dict(include_profile=True) for u in pagination.items],
        "total": pagination.total,
        "page": pagination.page,
        "pages": pagination.pages,
    }


def delete_user(current_user: User, user_id: int):
    if current_user.id == user_id:
        raise ValidationError("You cannot delete your own admin account")
    user = User.query.get(user_id)
    if not user:
        raise NotFoundError("User not found")
    name = user.full_name
    db.session.delete(user)
    log_activity(current_user.id, f"Deleted user '{name}'")
    db.session.commit()


def activity_logs(args) -> dict:
    page, per_page = parse_pagination(args, default_per_page=20)
    pagination = ActivityLog.query.order_by(ActivityLog.timestamp.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    return {
        "items": [log.to_dict() for log in pagination.items],
        "total": pagination.total,
        "page": pagination.page,
        "pages": pagination.pages,
    }


def system_stats() -> dict:
    active_since = datetime.now(timezone.utc) - timedelta(days=7)
    active_user_ids = (
        db.session.query(ActivityLog.user_id)
        .filter(ActivityLog.timestamp >= active_since)
        .distinct()
        .count()
    )
    return {
        "total_users": User.query.count(),
        "active_users": active_user_ids,
        "parents": User.query.filter_by(role=Role.PARENT).count(),
        "students": User.query.filter_by(role=Role.STUDENT).count(),
        "admins": User.query.filter_by(role=Role.ADMIN).count(),
        "total_chores": Chore.query.count(),
        "chores_completed": Chore.query.filter(
            Chore.status.in_([ChoreStatus.COMPLETED, ChoreStatus.VERIFIED])
        ).count(),
        "chores_verified": Chore.query.filter_by(status=ChoreStatus.VERIFIED).count(),
    }
