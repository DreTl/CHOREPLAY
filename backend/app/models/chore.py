from datetime import datetime, timezone

from app.extensions import db
from app.utils.constants import ChoreStatus, Difficulty


class Chore(db.Model):
    __tablename__ = "chores"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    category = db.Column(db.String(50), nullable=True, default="Cleaning")
    difficulty = db.Column(db.String(20), nullable=False, default=Difficulty.EASY)
    points = db.Column(db.Integer, nullable=False, default=10)
    estimated_duration = db.Column(db.Integer, nullable=True, default=15)
    deadline = db.Column(db.DateTime, nullable=True)
    status = db.Column(db.String(20), nullable=False, default=ChoreStatus.PENDING, index=True)
    assignment_source = db.Column(db.String(20), nullable=False, default="manual", index=True)
    template_id = db.Column(db.Integer, db.ForeignKey("chore_templates.id", ondelete="SET NULL"), nullable=True)

    assigned_by = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    assigned_to = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)

    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
    verified_at = db.Column(db.DateTime, nullable=True)

    assigner = db.relationship("User", back_populates="chores_created", foreign_keys=[assigned_by])
    assignee = db.relationship("User", back_populates="chores_assigned_to", foreign_keys=[assigned_to])
    template = db.relationship("ChoreTemplate", foreign_keys=[template_id])
    proofs = db.relationship("TaskProof", back_populates="chore", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "difficulty": self.difficulty,
            "points": self.points,
            "estimated_duration": self.estimated_duration,
            "deadline": self.deadline.isoformat() if self.deadline else None,
            "status": self.status,
            "assignment_source": self.assignment_source,
            "template_id": self.template_id,
            "assigned_by": self.assigned_by,
            "assigned_by_name": self.assigner.full_name if self.assigner else None,
            "assigned_to": self.assigned_to,
            "assigned_to_name": self.assignee.full_name if self.assignee else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "verified_at": self.verified_at.isoformat() if self.verified_at else None,
            "proofs": [p.to_dict() for p in self.proofs],
        }

    def __repr__(self):
        return f"<Chore {self.id} '{self.title}' [{self.status}]>"
