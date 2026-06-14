from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import auth_controller
from app.schemas import auth_models

ns = Namespace("auth", description="Authentication & account management")
models = auth_models(ns)


@ns.route("/register")
class Register(Resource):
    @ns.expect(models["register"], validate=False)
    @ns.doc("register_user")
    def post(self):
        return auth_controller.register()


@ns.route("/login")
class Login(Resource):
    @ns.expect(models["login"], validate=False)
    @ns.doc("login_user")
    def post(self):
        return auth_controller.login()


@ns.route("/refresh")
class Refresh(Resource):
    @ns.doc("refresh_token", security="Bearer")
    @jwt_required(refresh=True)
    def post(self):
        return auth_controller.refresh()


@ns.route("/logout")
class Logout(Resource):
    @ns.doc("logout", security="Bearer")
    @jwt_required(verify_type=False)
    def post(self):
        return auth_controller.logout()


@ns.route("/change-password")
class ChangePassword(Resource):
    @ns.expect(models["change_password"], validate=False)
    @ns.doc("change_password", security="Bearer")
    @jwt_required()
    def put(self):
        return auth_controller.change_password()


@ns.route("/me")
class Me(Resource):
    @ns.doc("current_user", security="Bearer")
    @jwt_required()
    def get(self):
        return auth_controller.me()
