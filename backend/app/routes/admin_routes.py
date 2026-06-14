from flask_restx import Namespace, Resource

from app.controllers import admin_controller
from app.utils.decorators import admin_required

ns = Namespace("admin", description="Administrator operations")


@ns.route("/users")
class AdminUsers(Resource):
    @ns.doc("admin_list_users", security="Bearer",
            params={"role": "Filter by role", "search": "Search name/email",
                    "page": "Page", "per_page": "Per page"})
    @admin_required
    def get(self):
        return admin_controller.list_users()


@ns.route("/users/<int:user_id>")
@ns.param("user_id", "The user identifier")
class AdminUserItem(Resource):
    @ns.doc("admin_delete_user", security="Bearer")
    @admin_required
    def delete(self, user_id):
        return admin_controller.delete_user(user_id)


@ns.route("/activity-logs")
class AdminActivityLogs(Resource):
    @ns.doc("admin_activity_logs", security="Bearer")
    @admin_required
    def get(self):
        return admin_controller.activity_logs()


@ns.route("/system-stats")
class AdminSystemStats(Resource):
    @ns.doc("admin_system_stats", security="Bearer")
    @admin_required
    def get(self):
        return admin_controller.system_stats()
