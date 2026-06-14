from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import analytics_controller

ns = Namespace("analytics", description="Dashboard analytics (Chart.js ready)")


@ns.route("/dashboard")
class AnalyticsDashboard(Resource):
    @ns.doc("analytics_dashboard", security="Bearer")
    @jwt_required()
    def get(self):
        return analytics_controller.dashboard()
