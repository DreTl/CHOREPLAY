"""Task completion request handlers (multipart proof upload)."""
from flask import request

from app.services import task_service
from app.utils.helpers import get_current_user
from app.utils.responses import success_response


def upload_proof():
    user = get_current_user()
    chore_id = request.form.get("chore_id")
    comment = request.form.get("comment")
    file_storage = request.files.get("image")
    data = task_service.upload_proof(user, chore_id, comment, file_storage)
    return success_response("Proof uploaded", data, 201)
