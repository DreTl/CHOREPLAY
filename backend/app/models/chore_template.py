from datetime import datetime, timezone

from app.extensions import db
from app.utils.constants import Difficulty


class ChoreTemplate(db.Model):
    __tablename__ = "chore_templates"

    id = db.Column(db.Integer, primary_key=True)
    parent_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    category = db.Column(db.String(50), nullable=False, default="Cleaning")
    difficulty = db.Column(db.String(20), nullable=False, default=Difficulty.EASY)
    points = db.Column(db.Integer, nullable=False, default=5)
    estimated_duration = db.Column(db.Integer, nullable=False, default=15)
    minimum_age = db.Column(db.Integer, nullable=True, default=5)
    maximum_age = db.Column(db.Integer, nullable=True, default=18)
    frequency = db.Column(db.String(20), nullable=False, default="Daily")
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    parent = db.relationship("User", foreign_keys=[parent_id])

    def to_dict(self):
        return {
            "id": self.id,
            "parent_id": self.parent_id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "difficulty": self.difficulty,
            "points": self.points,
            "estimated_duration": self.estimated_duration,
            "minimum_age": self.minimum_age,
            "maximum_age": self.maximum_age,
            "frequency": self.frequency,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
