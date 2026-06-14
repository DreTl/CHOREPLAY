"""Chore CRUD, workflow transitions and verification."""
from datetime import datetime

from app.extensions import db
from app.models import User, Chore
from app.utils.constants import Role, ChoreStatus, Difficulty
from app.utils.exceptions import NotFoundError, ForbiddenError, ValidationError
from app.utils.validators import require_fields, validate_choice
from .activity_service import log_activity, push_notification
from . import gamification_service


def _parse_deadline(value):
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (ValueError, AttributeError):
        raise ValidationError("Invalid deadline format (use ISO 8601)")


def _get_or_404(chore_id: int) -> Chore:
    chore = Chore.query.get(chore_id)
    if not chore:
        raise NotFoundError("Chore not found")
    return chore


def list_chores(current_user: User, filters: dict, page: int, per_page: int) -> dict:
    query = Chore.query

    # Students only ever see their own chores.
    if current_user.role == Role.STUDENT:
        query = query.filter_by(assigned_to=current_user.id)
    elif current_user.role == Role.PARENT:
        # Parents see chores they created or assigned to their children.
        child_ids = [p.user_id for p in current_user.managed_profiles]
        query = query.filter(
            db.or_(Chore.assigned_by == current_user.id, Chore.assigned_to.in_(child_ids or [-1]))
        )

    if filters.get("status"):
        validate_choice(filters["status"], ChoreStatus.ALL, "status")
        query = query.filter_by(status=filters["status"])
    if filters.get("assigned_to"):
        query = query.filter_by(assigned_to=filters["assigned_to"])
    if filters.get("search"):
        term = f"%{filters['search']}%"
        query = query.filter(Chore.title.ilike(term))

    query = query.order_by(Chore.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return {
        "items": [c.to_dict() for c in pagination.items],
        "total": pagination.total,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "pages": pagination.pages,
    }


def get_chore(current_user: User, chore_id: int) -> dict:
    chore = _get_or_404(chore_id)
    if current_user.role == Role.STUDENT and chore.assigned_to != current_user.id:
        raise ForbiddenError("You can only view your own chores")
    return chore.to_dict()


def create_chore(current_user: User, data: dict) -> dict:
    require_fields(data, ["title", "assigned_to"])
    if data.get("difficulty"):
        validate_choice(data["difficulty"], Difficulty.ALL, "difficulty")

    assignee = User.query.get(data["assigned_to"])
    if not assignee or assignee.role != Role.STUDENT:
        raise ValidationError("assigned_to must reference a valid student")

    chore = Chore(
        title=data["title"].strip(),
        description=data.get("description"),
        category=data.get("category", "Cleaning"),
        difficulty=data.get("difficulty", Difficulty.EASY),
        points=int(data.get("points", 10)),
        estimated_duration=int(data.get("estimated_duration", 15)),
        deadline=_parse_deadline(data.get("deadline")),
        assigned_by=current_user.id,
        assigned_to=assignee.id,
        status=ChoreStatus.PENDING,
        assignment_source="manual",
    )
    db.session.add(chore)
    db.session.flush()

    log_activity(current_user.id, f"Assigned chore '{chore.title}' to {assignee.full_name}")
    push_notification(
        assignee.id, "New Chore Assigned",
        f"You have a new task: {chore.title}", category="reminder",
    )
    db.session.commit()
    return chore.to_dict()


def update_chore(current_user: User, chore_id: int, data: dict) -> dict:
    chore = _get_or_404(chore_id)
    if current_user.role == Role.PARENT and chore.assigned_by != current_user.id:
        raise ForbiddenError("You can only edit chores you created")

    if "title" in data and data["title"]:
        chore.title = data["title"].strip()
    if "description" in data:
        chore.description = data["description"]
    if "difficulty" in data and data["difficulty"]:
        validate_choice(data["difficulty"], Difficulty.ALL, "difficulty")
        chore.difficulty = data["difficulty"]
    if "points" in data and data["points"] is not None:
        chore.points = int(data["points"])
    if "deadline" in data:
        chore.deadline = _parse_deadline(data["deadline"])
    if "assigned_to" in data and data["assigned_to"]:
        assignee = User.query.get(data["assigned_to"])
        if not assignee or assignee.role != Role.STUDENT:
            raise ValidationError("assigned_to must reference a valid student")
        chore.assigned_to = assignee.id

    log_activity(current_user.id, f"Updated chore '{chore.title}'")
    db.session.commit()
    return chore.to_dict()


def delete_chore(current_user: User, chore_id: int):
    chore = _get_or_404(chore_id)
    if current_user.role == Role.PARENT and chore.assigned_by != current_user.id:
        raise ForbiddenError("You can only delete chores you created")
    title = chore.title
    db.session.delete(chore)
    log_activity(current_user.id, f"Deleted chore '{title}'")
    db.session.commit()


def change_status(current_user: User, chore_id: int, new_status: str) -> dict:
    chore = _get_or_404(chore_id)
    validate_choice(new_status, ChoreStatus.ALL, "status")

    is_owner_parent = current_user.role in (Role.PARENT, Role.ADMIN)
    is_assignee = chore.assigned_to == current_user.id

    if current_user.role == Role.STUDENT and not is_assignee:
        raise ForbiddenError("You can only update your own chores")

    # Only a parent/admin may move a chore to Verified.
    if new_status == ChoreStatus.VERIFIED and not is_owner_parent:
        raise ForbiddenError("Only a parent or admin can verify a chore")

    allowed = ChoreStatus.TRANSITIONS.get(chore.status, ())
    if new_status != chore.status and new_status not in allowed:
        raise ValidationError(
            f"Cannot transition from '{chore.status}' to '{new_status}'"
        )

    chore.status = new_status
    result = {"chore": None, "gamification": None}

    if new_status == ChoreStatus.VERIFIED:
        chore.verified_at = datetime.utcnow()
        assignee = User.query.get(chore.assigned_to)
        gami = gamification_service.award_points(assignee, chore.points)
        result["gamification"] = gami
        log_activity(current_user.id, f"Verified chore '{chore.title}' for {assignee.full_name}")
        push_notification(
            assignee.id, "Chore Verified",
            f"You earned {chore.points} points for '{chore.title}'!",
            category="approval",
        )
    elif new_status == ChoreStatus.COMPLETED:
        log_activity(current_user.id, f"Marked chore '{chore.title}' as completed")
        if chore.assigned_by:
            push_notification(
                chore.assigned_by, "Completion Approval Needed",
                f"'{chore.title}' was completed and awaits your verification.",
                category="approval",
            )
    else:
        log_activity(current_user.id, f"Updated chore '{chore.title}' status to {new_status}")

    db.session.commit()
    result["chore"] = chore.to_dict()
    return result
