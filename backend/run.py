"""Application entry point.

Usage:
    flask --app run db upgrade        # run migrations
    flask --app run seed              # seed badges / rewards / admin
    python run.py                     # local dev server
    gunicorn "run:app"                # production
"""
from app import create_app
from app.extensions import db

app = create_app()


@app.shell_context_processor
def _shell_context():
    from app.models import (
        User, StudentProfile, Chore, TaskProof, Reward,
        RewardRedemption, Badge, UserBadge, Notification, ActivityLog,
    )
    return {
        "db": db,
        "User": User,
        "StudentProfile": StudentProfile,
        "Chore": Chore,
        "TaskProof": TaskProof,
        "Reward": Reward,
        "RewardRedemption": RewardRedemption,
        "Badge": Badge,
        "UserBadge": UserBadge,
        "Notification": Notification,
        "ActivityLog": ActivityLog,
    }


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(__import__("os").getenv("PORT", 5000)), debug=True)
