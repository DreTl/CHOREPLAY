from datetime import datetime, timezone

from app.extensions import db


class Reward(db.Model):
    __tablename__ = "rewards"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=True)
    points_required = db.Column(db.Integer, nullable=False, default=50)
    icon = db.Column(db.String(50), nullable=True)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    redemptions = db.relationship(
        "RewardRedemption", back_populates="reward", cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "points_required": self.points_required,
            "icon": self.icon,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Reward {self.title} ({self.points_required} pts)>"


class RewardRedemption(db.Model):
    __tablename__ = "reward_redemptions"

    id = db.Column(db.Integer, primary_key=True)
    reward_id = db.Column(db.Integer, db.ForeignKey("rewards.id", ondelete="CASCADE"), nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    points_spent = db.Column(db.Integer, nullable=False, default=0)
    redeemed_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    reward = db.relationship("Reward", back_populates="redemptions")
    student = db.relationship("User", back_populates="redemptions")

    def to_dict(self):
        return {
            "id": self.id,
            "reward_id": self.reward_id,
            "reward_title": self.reward.title if self.reward else None,
            "student_id": self.student_id,
            "student_name": self.student.full_name if self.student else None,
            "points_spent": self.points_spent,
            "redeemed_at": self.redeemed_at.isoformat() if self.redeemed_at else None,
        }

    def __repr__(self):
        return f"<RewardRedemption reward_id={self.reward_id} student_id={self.student_id}>"
