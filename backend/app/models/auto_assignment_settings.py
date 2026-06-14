from datetime import datetime, timezone

from app.extensions import db


class AutoAssignmentSettings(db.Model):
    __tablename__ = "auto_assignment_settings"

    id = db.Column(db.Integer, primary_key=True)
    parent_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    enabled = db.Column(db.Boolean, nullable=False, default=False)
    assignment_mode = db.Column(db.String(20), nullable=False, default="smart")
    assignment_frequency = db.Column(db.String(20), nullable=False, default="Daily")
    max_tasks_per_day = db.Column(db.Integer, nullable=False, default=3)
    allow_repeated_tasks = db.Column(db.Boolean, nullable=False, default=False)
    fairness_mode = db.Column(db.String(20), nullable=False, default="balanced")
    require_approval = db.Column(db.Boolean, nullable=False, default=False)
    last_run_at = db.Column(db.DateTime, nullable=True)
    next_run_at = db.Column(db.DateTime, nullable=True)
    rotation_index = db.Column(db.Integer, nullable=False, default=0)
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    parent = db.relationship("User", foreign_keys=[parent_id])

    def to_dict(self):
        return {
            "id": self.id,
            "parent_id": self.parent_id,
            "enabled": self.enabled,
            "assignment_mode": self.assignment_mode,
            "assignment_frequency": self.assignment_frequency,
            "max_tasks_per_day": self.max_tasks_per_day,
            "allow_repeated_tasks": self.allow_repeated_tasks,
            "fairness_mode": self.fairness_mode,
            "require_approval": self.require_approval,
            "last_run_at": self.last_run_at.isoformat() if self.last_run_at else None,
            "next_run_at": self.next_run_at.isoformat() if self.next_run_at else None,
            "rotation_index": self.rotation_index,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
