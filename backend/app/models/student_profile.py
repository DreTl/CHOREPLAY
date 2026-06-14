from datetime import date

from app.extensions import db


class StudentProfile(db.Model):
    __tablename__ = "student_profiles"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    parent_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    age = db.Column(db.Integer, nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    school = db.Column(db.String(150), nullable=True)
    badge_count = db.Column(db.Integer, nullable=False, default=0)
    current_streak = db.Column(db.Integer, nullable=False, default=0)
    longest_streak = db.Column(db.Integer, nullable=False, default=0)
    last_verified_date = db.Column(db.Date, nullable=True)

    user = db.relationship("User", back_populates="student_profile", foreign_keys=[user_id])
    parent = db.relationship("User", back_populates="managed_profiles", foreign_keys=[parent_id])

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "parent_id": self.parent_id,
            "age": self.age,
            "gender": self.gender,
            "school": self.school,
            "badge_count": self.badge_count,
            "current_streak": self.current_streak,
            "longest_streak": self.longest_streak,
            "last_verified_date": self.last_verified_date.isoformat() if self.last_verified_date else None,
        }

    def __repr__(self):
        return f"<StudentProfile user_id={self.user_id} parent_id={self.parent_id}>"
