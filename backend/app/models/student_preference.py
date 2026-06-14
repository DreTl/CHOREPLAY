import json

from app.extensions import db


class StudentPreference(db.Model):
    __tablename__ = "student_preferences"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    favorite_categories = db.Column(db.Text, nullable=True, default="[]")
    unavailable_days = db.Column(db.Text, nullable=True, default="[]")
    max_daily_tasks = db.Column(db.Integer, nullable=False, default=3)
    skill_level = db.Column(db.String(20), nullable=False, default="Beginner")

    student = db.relationship("User", foreign_keys=[student_id])

    def _parse_json(self, value, default=None):
        if default is None:
            default = []
        if not value:
            return default
        try:
            return json.loads(value)
        except (json.JSONDecodeError, TypeError):
            return default

    def _dump_json(self, value):
        return json.dumps(value or [])

    @property
    def categories_list(self):
        return self._parse_json(self.favorite_categories)

    @categories_list.setter
    def categories_list(self, value):
        self.favorite_categories = self._dump_json(value)

    @property
    def days_list(self):
        return self._parse_json(self.unavailable_days)

    @days_list.setter
    def days_list(self, value):
        self.unavailable_days = self._dump_json(value)

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "favorite_categories": self.categories_list,
            "unavailable_days": self.days_list,
            "max_daily_tasks": self.max_daily_tasks,
            "skill_level": self.skill_level,
        }
