from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import user_controller
from app.schemas import profile_models
from app.utils.decorators import role_required
from app.utils.constants import Role

ns = Namespace("users", description="User profile, directory, and settings")
models = profile_models(ns)


@ns.route("/profile")
class UserProfile(Resource):
    @ns.doc("update_profile", security="Bearer")
    @jwt_required()
    def put(self):
        return user_controller.update_profile()


@ns.route("/students")
class StudentList(Resource):
    @ns.doc("list_students", security="Bearer")
    @jwt_required()
    def get(self):
        return user_controller.list_students()


@ns.route("/children")
class ChildrenList(Resource):
    @ns.doc("list_children", security="Bearer")
    @role_required(Role.PARENT)
    def get(self):
        return user_controller.list_children()

    @ns.doc("create_child", security="Bearer")
    @role_required(Role.PARENT)
    def post(self):
        return user_controller.create_child()


@ns.route("/children/link")
class LinkChild(Resource):
    @ns.doc("link_child", security="Bearer")
    @role_required(Role.PARENT)
    def post(self):
        return user_controller.link_child()


@ns.route("/settings")
class UserSettingsResource(Resource):
    @ns.doc("get_settings", security="Bearer")
    @jwt_required()
    def get(self):
        return user_controller.get_settings()

    @ns.doc("update_settings", security="Bearer")
    @jwt_required()
    def put(self):
        return user_controller.update_settings()
