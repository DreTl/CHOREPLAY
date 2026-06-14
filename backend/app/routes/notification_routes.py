from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import notification_controller

ns = Namespace("notifications", description="User notifications")


@ns.route("")
class NotificationList(Resource):
    @ns.doc("list_notifications", security="Bearer", params={"unread": "true to filter unread"})
    @jwt_required()
    def get(self):
        return notification_controller.list_notifications()


@ns.route("/unread-count")
class NotificationUnreadCount(Resource):
    @ns.doc("unread_count", security="Bearer")
    @jwt_required()
    def get(self):
        return notification_controller.unread_count()


@ns.route("/read-all")
class NotificationReadAll(Resource):
    @ns.doc("mark_all_read", security="Bearer")
    @jwt_required()
    def patch(self):
        return notification_controller.mark_all_read()


@ns.route("/<int:notification_id>/read")
@ns.param("notification_id", "The notification identifier")
class NotificationRead(Resource):
    @ns.doc("mark_read", security="Bearer")
    @jwt_required()
    def patch(self, notification_id):
        return notification_controller.mark_read(notification_id)
