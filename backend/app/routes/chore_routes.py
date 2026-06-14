from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import chore_controller
from app.schemas import chore_models
from app.utils.decorators import role_required
from app.utils.constants import Role

ns = Namespace("chores", description="Chore management")
models = chore_models(ns)


@ns.route("")
class ChoreList(Resource):
    @ns.doc("list_chores", security="Bearer",
            params={"status": "Filter by status", "assigned_to": "Filter by student id",
                    "search": "Search by title", "page": "Page number", "per_page": "Items per page"})
    @jwt_required()
    def get(self):
        return chore_controller.list_chores()

    @ns.expect(models["chore_input"], validate=False)
    @ns.doc("create_chore", security="Bearer")
    @role_required(Role.PARENT, Role.ADMIN)
    def post(self):
        return chore_controller.create_chore()


@ns.route("/<int:chore_id>")
@ns.param("chore_id", "The chore identifier")
class ChoreItem(Resource):
    @ns.doc("get_chore", security="Bearer")
    @jwt_required()
    def get(self, chore_id):
        return chore_controller.get_chore(chore_id)

    @ns.expect(models["chore_input"], validate=False)
    @ns.doc("update_chore", security="Bearer")
    @role_required(Role.PARENT, Role.ADMIN)
    def put(self, chore_id):
        return chore_controller.update_chore(chore_id)

    @ns.doc("delete_chore", security="Bearer")
    @role_required(Role.PARENT, Role.ADMIN)
    def delete(self, chore_id):
        return chore_controller.delete_chore(chore_id)


@ns.route("/<int:chore_id>/status")
@ns.param("chore_id", "The chore identifier")
class ChoreStatus(Resource):
    @ns.expect(models["chore_status"], validate=False)
    @ns.doc("change_chore_status", security="Bearer")
    @jwt_required()
    def patch(self, chore_id):
        return chore_controller.change_status(chore_id)
