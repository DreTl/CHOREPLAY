"""Points, levels and badge unlocking logic."""
from datetime import date, timedelta

from app.extensions import db
from app.models import User, Chore, Badge, UserBadge, StudentProfile
from app.utils.constants import ChoreStatus, level_for_points, STREAK_BONUSES
from .activity_service import log_activity, push_notification


def _verified_count(user_id: int) -> int:
    return Chore.query.filter_by(assigned_to=user_id, status=ChoreStatus.VERIFIED).count()


def evaluate_badges(user: User) -> list[Badge]:
    """Unlock any badges the user now qualifies for. Returns newly awarded."""
    newly_awarded = []
    verified = _verified_count(user.id)
    owned_ids = {ub.badge_id for ub in user.badges}

    for badge in Badge.query.all():
        if badge.id in owned_ids:
            continue
        qualifies = False
        if badge.rule == "verified_count" and verified >= (badge.threshold or 0):
            qualifies = True
        elif badge.rule == "points" and user.points >= (badge.threshold or 0):
            qualifies = True

        if qualifies:
            db.session.add(UserBadge(user_id=user.id, badge_id=badge.id))
            newly_awarded.append(badge)
            push_notification(
                user.id,
                "Badge Unlocked!",
                f"You earned the '{badge.title}' badge {badge.icon or ''}".strip(),
                category="reward",
            )

    if newly_awarded:
        profile = StudentProfile.query.filter_by(user_id=user.id).first()
        if profile:
            profile.badge_count = (profile.badge_count or 0) + len(newly_awarded)

    return newly_awarded


def _update_streak(profile: StudentProfile) -> int:
    """Update streak on verification. Returns streak bonus points."""
    today = date.today()
    if profile.last_verified_date == today:
        return 0

    if profile.last_verified_date == today - timedelta(days=1):
        profile.current_streak = (profile.current_streak or 0) + 1
    else:
        profile.current_streak = 1

    profile.last_verified_date = today
    profile.longest_streak = max(profile.longest_streak or 0, profile.current_streak)

    bonus = 0
    for threshold, pts in sorted(STREAK_BONUSES.items(), reverse=True):
        if profile.current_streak >= threshold:
            bonus = pts
            break
    return bonus


def award_points(user: User, points: int) -> dict:
    """Add points, recompute level and evaluate badges. Caller commits."""
    profile = StudentProfile.query.filter_by(user_id=user.id).first()
    streak_bonus = 0
    if profile:
        streak_bonus = _update_streak(profile)

    total_points = points + streak_bonus
    user.points = (user.points or 0) + total_points
    new_level = level_for_points(user.points)
    leveled_up = new_level != user.level
    user.level = new_level

    if streak_bonus > 0:
        push_notification(
            user.id,
            "Streak Bonus!",
            f"{profile.current_streak}-day streak! +{streak_bonus} bonus points.",
            category="reward",
        )

    if leveled_up:
        push_notification(
            user.id,
            "Level Up!",
            f"Congratulations! You reached the {new_level} level.",
            category="reward",
        )
        log_activity(user.id, f"Reached {new_level} level")

    badges = evaluate_badges(user)
    return {
        "points": user.points,
        "level": user.level,
        "leveled_up": leveled_up,
        "streak_bonus": streak_bonus,
        "current_streak": profile.current_streak if profile else 0,
        "new_badges": [b.to_dict() for b in badges],
    }
