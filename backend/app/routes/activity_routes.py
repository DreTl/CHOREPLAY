from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import activity_controller

ns = Namespace("activities", description="Recent platform activity")


@ns.route("")
class ActivityList(Resource):
    @ns.doc("list_activities", security="Bearer")
    @jwt_required()
    def get(self):
        return activity_controller.recent_activities()
