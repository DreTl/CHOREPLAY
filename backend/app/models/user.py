from datetime import datetime, timezone

from app.extensions import db, bcrypt
from app.utils.constants import Role


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    username = db.Column(db.String(30), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    phone_number = db.Column(db.String(20), nullable=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default=Role.STUDENT, index=True)
    avatar = db.Column(db.String(255), nullable=True)
    level = db.Column(db.String(20), nullable=False, default="Beginner")
    points = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # One-to-one student profile (only populated for student accounts).
    student_profile = db.relationship(
        "StudentProfile",
        back_populates="user",
        uselist=False,
        foreign_keys="StudentProfile.user_id",
        cascade="all, delete-orphan",
    )

    # Children managed by this parent (via StudentProfile.parent_id).
    managed_profiles = db.relationship(
        "StudentProfile",
        back_populates="parent",
        foreign_keys="StudentProfile.parent_id",
    )

    chores_assigned_to = db.relationship(
        "Chore", back_populates="assignee", foreign_keys="Chore.assigned_to"
    )
    chores_created = db.relationship(
        "Chore", back_populates="assigner", foreign_keys="Chore.assigned_by"
    )

    notifications = db.relationship(
        "Notification", back_populates="recipient", cascade="all, delete-orphan"
    )
    activity_logs = db.relationship(
        "ActivityLog", back_populates="user", cascade="all, delete-orphan"
    )
    badges = db.relationship(
        "UserBadge", back_populates="user", cascade="all, delete-orphan"
    )
    redemptions = db.relationship(
        "RewardRedemption", back_populates="student", cascade="all, delete-orphan"
    )

    # ----- password helpers -----
    def set_password(self, password: str):
        self.password_hash = bcrypt.generate_password_hash(password).decode("utf-8")

    def check_password(self, password: str) -> bool:
        return bcrypt.check_password_hash(self.password_hash, password)

    # ----- serialization -----
    def to_dict(self, include_profile=False):
        badge_ids = []
        badge_list = []
        if self.badges:
            for ub in self.badges:
                if ub.badge:
                    badge_ids.append(ub.badge.id)
                    badge_list.append(ub.badge.to_dict())

        parent_id = None
        badge_count = 0
        if self.student_profile:
            parent_id = self.student_profile.parent_id
            badge_count = self.student_profile.badge_count or len(badge_list)

        data = {
            "id": self.id,
            "full_name": self.full_name,
            "username": self.username,
            "email": self.email,
            "phone_number": self.phone_number,
            "role": self.role,
            "avatar": self.avatar or f"https://api.dicebear.com/7.x/avataaars/svg?seed={self.username}",
            "level": self.level,
            "points": self.points,
            "parent_id": parent_id,
            "badge_count": badge_count,
            "badges": badge_list,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_profile and self.student_profile:
            data["profile"] = self.student_profile.to_dict()
        return data

    def __repr__(self):
        return f"<User {self.username} ({self.role})>"
