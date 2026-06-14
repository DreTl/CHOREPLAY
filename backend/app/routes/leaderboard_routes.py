from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import leaderboard_controller

ns = Namespace("leaderboard", description="Student rankings")


@ns.route("")
class Leaderboard(Resource):
    @ns.doc("get_leaderboard", security="Bearer",
            params={"period": "weekly | monthly | all-time", "limit": "Max rows"})
    @jwt_required()
    def get(self):
        return leaderboard_controller.get_leaderboard()
