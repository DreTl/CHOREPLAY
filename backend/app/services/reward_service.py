"""Reward catalog management and redemption."""
from app.extensions import db
from app.models import User, Reward, RewardRedemption
from app.utils.constants import Role
from app.utils.exceptions import NotFoundError, ValidationError, ConflictError
from app.utils.validators import require_fields
from .activity_service import log_activity, push_notification


def list_rewards(current_user=None) -> list[dict]:
    query = Reward.query
    if not current_user or current_user.role not in (Role.PARENT, Role.ADMIN):
        query = query.filter_by(is_active=True)
    return [r.to_dict() for r in query.order_by(Reward.points_required.asc()).all()]


def create_reward(current_user: User, data: dict) -> dict:
    require_fields(data, ["title", "points_required"])
    try:
        points_required = int(data["points_required"])
    except (TypeError, ValueError):
        raise ValidationError("points_required must be an integer")
    if points_required < 0:
        raise ValidationError("points_required must be non-negative")

    reward = Reward(
        title=data["title"].strip(),
        description=data.get("description"),
        points_required=points_required,
        icon=data.get("icon"),
    )
    db.session.add(reward)
    log_activity(current_user.id, f"Created reward '{reward.title}'")
    db.session.commit()
    return reward.to_dict()


def redeem_reward(current_user: User, data: dict) -> dict:
    require_fields(data, ["reward_id"])
    reward = Reward.query.get(data["reward_id"])
    if not reward or not reward.is_active:
        raise NotFoundError("Reward not found")

    if current_user.points < reward.points_required:
        raise ConflictError("Insufficient points to redeem this reward")

    current_user.points -= reward.points_required
    redemption = RewardRedemption(
        reward_id=reward.id,
        student_id=current_user.id,
        points_spent=reward.points_required,
    )
    db.session.add(redemption)

    log_activity(current_user.id, f"Redeemed reward '{reward.title}'")
    push_notification(
        current_user.id, "Reward Redeemed",
        f"You redeemed '{reward.title}' for {reward.points_required} points.",
        category="reward",
    )
    db.session.commit()
    return {
        "redemption": redemption.to_dict(),
        "remaining_points": current_user.points,
    }


def list_redemptions(current_user: User) -> list[dict]:
    query = RewardRedemption.query
    if current_user.role == Role.STUDENT:
        query = query.filter_by(student_id=current_user.id)
    return [r.to_dict() for r in query.order_by(RewardRedemption.redeemed_at.desc()).all()]


def update_reward(current_user: User, reward_id: int, data: dict) -> dict:
    reward = Reward.query.get(reward_id)
    if not reward:
        raise NotFoundError("Reward not found")

    if "title" in data and data["title"]:
        reward.title = data["title"].strip()
    if "description" in data:
        reward.description = data.get("description")
    if "points_required" in data:
        try:
            points = int(data["points_required"])
        except (TypeError, ValueError):
            raise ValidationError("points_required must be an integer")
        if points < 0:
            raise ValidationError("points_required must be non-negative")
        reward.points_required = points
    if "icon" in data:
        reward.icon = data.get("icon")
    if "is_active" in data:
        reward.is_active = bool(data["is_active"])

    log_activity(current_user.id, f"Updated reward '{reward.title}'")
    db.session.commit()
    return reward.to_dict()


def delete_reward(current_user: User, reward_id: int) -> None:
    reward = Reward.query.get(reward_id)
    if not reward:
        raise NotFoundError("Reward not found")
    title = reward.title
    db.session.delete(reward)
    log_activity(current_user.id, f"Deleted reward '{title}'")
    db.session.commit()
