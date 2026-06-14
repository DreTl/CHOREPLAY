"""Leaderboard rankings: weekly / monthly / all-time."""
from datetime import datetime, timedelta, timezone

from app.extensions import db
from app.models import User, Chore
from app.utils.constants import Role, ChoreStatus, level_for_points


def _period_start(period: str):
    now = datetime.now(timezone.utc)
    if period == "weekly":
        return now - timedelta(days=7)
    if period == "monthly":
        return now - timedelta(days=30)
    return None  # all-time


def get_leaderboard(period="all-time", limit=20) -> dict:
    period = period.lower()
    start = _period_start(period)

    if start is None:
        # All-time uses the persisted total points on the user.
        students = (
            User.query.filter_by(role=Role.STUDENT)
            .order_by(User.points.desc())
            .limit(limit)
            .all()
        )
        rows = [
            {
                "rank": i + 1,
                "student_id": s.id,
                "student": s.full_name,
                "avatar": s.avatar,
                "level": s.level,
                "total_points": s.points,
            }
            for i, s in enumerate(students)
        ]
    else:
        # Period rankings sum points from chores verified within the window.
        results = (
            db.session.query(
                User.id, User.full_name, User.avatar,
                db.func.coalesce(db.func.sum(Chore.points), 0).label("pts"),
            )
            .join(Chore, Chore.assigned_to == User.id)
            .filter(
                User.role == Role.STUDENT,
                Chore.status == ChoreStatus.VERIFIED,
                Chore.verified_at >= start,
            )
            .group_by(User.id, User.full_name, User.avatar)
            .order_by(db.text("pts DESC"))
            .limit(limit)
            .all()
        )
        rows = [
            {
                "rank": i + 1,
                "student_id": r.id,
                "student": r.full_name,
                "avatar": r.avatar,
                "level": level_for_points(int(r.pts)),
                "total_points": int(r.pts),
            }
            for i, r in enumerate(results)
        ]

    return {"period": period, "leaderboard": rows}
