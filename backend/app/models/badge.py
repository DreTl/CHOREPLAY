from datetime import datetime, timezone

from app.extensions import db


class Badge(db.Model):
    __tablename__ = "badges"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(80), unique=True, nullable=False)
    icon = db.Column(db.String(50), nullable=True)
    description = db.Column(db.String(255), nullable=True)
    rule = db.Column(db.String(40), nullable=True)        # e.g. "verified_count" / "points"
    threshold = db.Column(db.Integer, nullable=True)

    user_badges = db.relationship(
        "UserBadge", back_populates="badge", cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "icon": self.icon,
            "description": self.description,
            "rule": self.rule,
            "threshold": self.threshold,
        }

    def __repr__(self):
        return f"<Badge {self.title}>"


class UserBadge(db.Model):
    __tablename__ = "user_badges"
    __table_args__ = (db.UniqueConstraint("user_id", "badge_id", name="uq_user_badge"),)

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    badge_id = db.Column(db.Integer, db.ForeignKey("badges.id", ondelete="CASCADE"), nullable=False)
    awarded_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    user = db.relationship("User", back_populates="badges")
    badge = db.relationship("Badge", back_populates="user_badges")

    def to_dict(self):
        data = {
            "id": self.id,
            "user_id": self.user_id,
            "badge_id": self.badge_id,
            "awarded_at": self.awarded_at.isoformat() if self.awarded_at else None,
        }
        if self.badge:
            data.update({"title": self.badge.title, "icon": self.badge.icon, "description": self.badge.description})
        return data

    def __repr__(self):
        return f"<UserBadge user_id={self.user_id} badge_id={self.badge_id}>"
