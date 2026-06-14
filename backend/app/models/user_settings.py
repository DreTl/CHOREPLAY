from app.extensions import db


class UserSettings(db.Model):
    __tablename__ = "user_settings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    email_notifications = db.Column(db.Boolean, nullable=False, default=True)
    push_notifications = db.Column(db.Boolean, nullable=False, default=True)
    weekly_summary = db.Column(db.Boolean, nullable=False, default=False)
    reward_alerts = db.Column(db.Boolean, nullable=False, default=True)

    user = db.relationship("User", backref=db.backref("settings", uselist=False, cascade="all, delete-orphan"))

    def to_dict(self):
        return {
            "email_notifications": self.email_notifications,
            "push_notifications": self.push_notifications,
            "weekly_summary": self.weekly_summary,
            "reward_alerts": self.reward_alerts,
        }

    @classmethod
    def defaults(cls):
        return {
            "email_notifications": True,
            "push_notifications": True,
            "weekly_summary": False,
            "reward_alerts": True,
        }
