from datetime import datetime, timezone

from app.extensions import db


class TaskProof(db.Model):
    __tablename__ = "task_proofs"

    id = db.Column(db.Integer, primary_key=True)
    chore_id = db.Column(db.Integer, db.ForeignKey("chores.id", ondelete="CASCADE"), nullable=False)
    image_url = db.Column(db.String(255), nullable=True)
    comment = db.Column(db.Text, nullable=True)
    uploaded_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    chore = db.relationship("Chore", back_populates="proofs")

    def to_dict(self):
        return {
            "id": self.id,
            "chore_id": self.chore_id,
            "image_url": self.image_url,
            "comment": self.comment,
            "uploaded_at": self.uploaded_at.isoformat() if self.uploaded_at else None,
        }

    def __repr__(self):
        return f"<TaskProof chore_id={self.chore_id}>"
