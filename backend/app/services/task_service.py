"""Task completion: proof uploads with optional image + comment."""
import os

from flask import current_app
from werkzeug.utils import secure_filename

from app.extensions import db
from app.models import User, Chore, TaskProof
from app.utils.constants import Role, ChoreStatus
from app.utils.exceptions import NotFoundError, ForbiddenError, ValidationError
from app.utils.helpers import allowed_file, unique_filename
from .activity_service import log_activity, push_notification


def upload_proof(current_user: User, chore_id, comment, file_storage) -> dict:
    if not chore_id:
        raise ValidationError("chore_id is required")

    chore = Chore.query.get(int(chore_id))
    if not chore:
        raise NotFoundError("Chore not found")
    if current_user.role == Role.STUDENT and chore.assigned_to != current_user.id:
        raise ForbiddenError("You can only submit proof for your own chores")

    image_url = None
    if file_storage and file_storage.filename:
        if not allowed_file(file_storage.filename):
            raise ValidationError("Unsupported file type")
        upload_dir = current_app.config["UPLOAD_FOLDER"]
        os.makedirs(upload_dir, exist_ok=True)
        secure_name = secure_filename(file_storage.filename)
        stored_name = unique_filename(secure_name)
        file_storage.save(os.path.join(upload_dir, stored_name))
        image_url = f"/uploads/proofs/{stored_name}"

    if not image_url and not comment:
        raise ValidationError("Provide an image and/or a comment as proof")

    proof = TaskProof(chore_id=chore.id, image_url=image_url, comment=comment)
    db.session.add(proof)

    # Submitting proof moves the chore to Completed (awaiting verification).
    if chore.status in (ChoreStatus.PENDING, ChoreStatus.IN_PROGRESS):
        chore.status = ChoreStatus.COMPLETED
        if chore.assigned_by:
            push_notification(
                chore.assigned_by, "Completion Approval Needed",
                f"'{chore.title}' was completed and awaits your verification.",
                category="approval",
            )

    log_activity(current_user.id, f"Uploaded proof for chore '{chore.title}'")
    db.session.commit()
    return {"proof": proof.to_dict(), "chore": chore.to_dict()}
