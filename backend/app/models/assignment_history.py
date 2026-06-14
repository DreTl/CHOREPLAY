from datetime import datetime, timezone

from app.extensions import db


class AssignmentHistory(db.Model):
    __tablename__ = "assignment_history"

    id = db.Column(db.Integer, primary_key=True)
    parent_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    template_id = db.Column(db.Integer, db.ForeignKey("chore_templates.id", ondelete="SET NULL"), nullable=True)
    chore_id = db.Column(db.Integer, db.ForeignKey("chores.id", ondelete="SET NULL"), nullable=True)
    assignment_score = db.Column(db.Float, nullable=True)
    assignment_mode = db.Column(db.String(20), nullable=False, default="smart")
    category = db.Column(db.String(50), nullable=True)
    assigned_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    parent = db.relationship("User", foreign_keys=[parent_id])
    student = db.relationship("User", foreign_keys=[student_id])
    template = db.relationship("ChoreTemplate", foreign_keys=[template_id])
    chore = db.relationship("Chore", foreign_keys=[chore_id])

    def to_dict(self):
        return {
            "id": self.id,
            "parent_id": self.parent_id,
            "student_id": self.student_id,
            "student_name": self.student.full_name if self.student else None,
            "template_id": self.template_id,
            "template_title": self.template.title if self.template else None,
            "chore_id": self.chore_id,
            "chore_title": self.chore.title if self.chore else None,
            "assignment_score": self.assignment_score,
            "assignment_mode": self.assignment_mode,
            "category": self.category,
            "assigned_at": self.assigned_at.isoformat() if self.assigned_at else None,
        }
