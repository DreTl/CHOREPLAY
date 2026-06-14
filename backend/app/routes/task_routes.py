from flask_restx import Namespace, Resource, reqparse
from werkzeug.datastructures import FileStorage
from flask_jwt_extended import jwt_required

from app.controllers import task_controller

ns = Namespace("tasks", description="Task completion & proof uploads")

upload_parser = reqparse.RequestParser()
upload_parser.add_argument("chore_id", location="form", required=True, help="Chore id")
upload_parser.add_argument("comment", location="form", required=False)
upload_parser.add_argument("image", location="files", type=FileStorage, required=False)


@ns.route("/upload-proof")
class UploadProof(Resource):
    @ns.expect(upload_parser)
    @ns.doc("upload_proof", security="Bearer")
    @jwt_required()
    def post(self):
        return task_controller.upload_proof()
