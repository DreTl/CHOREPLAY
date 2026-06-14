"""Dashboard analytics, formatted to be Chart.js friendly."""
from datetime import datetime, timedelta, timezone

from app.extensions import db
from app.models import User, Chore, RewardRedemption
from app.utils.constants import Role, ChoreStatus


def _scope_chore_query(current_user: User):
    """Restrict the chore query to the data a user is allowed to see."""
    query = Chore.query
    if current_user.role == Role.STUDENT:
        query = query.filter(Chore.assigned_to == current_user.id)
    elif current_user.role == Role.PARENT:
        child_ids = [p.user_id for p in current_user.managed_profiles]
        query = query.filter(
            db.or_(Chore.assigned_by == current_user.id, Chore.assigned_to.in_(child_ids or [-1]))
        )
    return query


def dashboard(current_user: User) -> dict:
    base = _scope_chore_query(current_user)

    completed = base.filter(Chore.status.in_([ChoreStatus.COMPLETED, ChoreStatus.VERIFIED])).count()
    verified = base.filter(Chore.status == ChoreStatus.VERIFIED).count()
    pending = base.filter(Chore.status.in_([ChoreStatus.PENDING, ChoreStatus.IN_PROGRESS])).count()
    total = base.count()

    # Weekly completion: last 7 days, verified chores per day (Chart.js series).
    today = datetime.now(timezone.utc).date()
    labels, completed_series, assigned_series = [], [], []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        next_day = day + timedelta(days=1)
        labels.append(day.strftime("%a"))
        completed_series.append(
            base.filter(
                Chore.status == ChoreStatus.VERIFIED,
                Chore.verified_at >= datetime(day.year, day.month, day.day, tzinfo=timezone.utc),
                Chore.verified_at < datetime(next_day.year, next_day.month, next_day.day, tzinfo=timezone.utc),
            ).count()
        )
        assigned_series.append(
            base.filter(
                Chore.created_at >= datetime(day.year, day.month, day.day, tzinfo=timezone.utc),
                Chore.created_at < datetime(next_day.year, next_day.month, next_day.day, tzinfo=timezone.utc),
            ).count()
        )

    weekly_completion_rate = round((completed / total * 100), 1) if total else 0.0

    # Top students (all-time points).
    top_students = (
        User.query.filter_by(role=Role.STUDENT)
        .order_by(User.points.desc())
        .limit(5)
        .all()
    )

    # Reward statistics: redemptions grouped by reward title.
    reward_rows = (
        db.session.query(RewardRedemption.reward_id, db.func.count(RewardRedemption.id))
        .group_by(RewardRedemption.reward_id)
        .all()
    )
    from app.models import Reward
    reward_labels, reward_values = [], []
    for reward_id, count in reward_rows:
        reward = Reward.query.get(reward_id)
        reward_labels.append(reward.title if reward else f"#{reward_id}")
        reward_values.append(count)

    # Task distribution by difficulty.
    dist_rows = (
        base.with_entities(Chore.difficulty, db.func.count(Chore.id))
        .group_by(Chore.difficulty)
        .all()
    )

    result = {
        "summary": {
            "total_chores": total,
            "completed_chores": completed,
            "verified_chores": verified,
            "pending_chores": pending,
            "weekly_completion_rate": weekly_completion_rate,
        },
        "weekly_completion": {
            "labels": labels,
            "datasets": [
                {"label": "Completed", "data": completed_series},
                {"label": "Assigned", "data": assigned_series},
            ],
        },
        "top_students": {
            "labels": [s.full_name for s in top_students],
            "datasets": [{"label": "Points", "data": [s.points for s in top_students]}],
        },
        "reward_statistics": {
            "labels": reward_labels,
            "datasets": [{"label": "Redemptions", "data": reward_values}],
        },
        "task_distribution": {
            "labels": [row[0] for row in dist_rows],
            "datasets": [{"label": "Tasks", "data": [row[1] for row in dist_rows]}],
        },
    }

    if current_user.role in (Role.PARENT, Role.ADMIN):
        from . import auto_assignment_service
        result["automation"] = auto_assignment_service.get_analytics(current_user)

    return result
