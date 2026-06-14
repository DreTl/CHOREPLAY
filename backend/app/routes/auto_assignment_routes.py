from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import auto_assignment_controller
from app.utils.constants import Role
from app.utils.decorators import role_required

ns = Namespace("auto-assignment", description="Intelligent auto-chore assignment")


@ns.route("/generate")
class GenerateAssignments(Resource):
    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("generate_assignments", security="Bearer")
    def post(self):
        return auto_assignment_controller.generate()


@ns.route("/history")
class AssignmentHistory(Resource):
    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("assignment_history", security="Bearer")
    def get(self):
        return auto_assignment_controller.get_history()


@ns.route("/settings")
class AssignmentSettings(Resource):
    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("get_assignment_settings", security="Bearer")
    def get(self):
        return auto_assignment_controller.get_settings()

    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("update_assignment_settings", security="Bearer")
    def put(self):
        return auto_assignment_controller.update_settings()


@ns.route("/toggle")
class ToggleAutomation(Resource):
    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("toggle_automation", security="Bearer")
    def post(self):
        return auto_assignment_controller.toggle()


@ns.route("/templates")
class ChoreTemplates(Resource):
    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("list_templates", security="Bearer")
    def get(self):
        return auto_assignment_controller.get_templates()

    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("create_template", security="Bearer")
    def post(self):
        return auto_assignment_controller.create_template()


@ns.route("/templates/<int:template_id>")
class ChoreTemplateDetail(Resource):
    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("update_template", security="Bearer")
    def put(self, template_id):
        return auto_assignment_controller.update_template(template_id)

    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("delete_template", security="Bearer")
    def delete(self, template_id):
        return auto_assignment_controller.delete_template(template_id)


@ns.route("/preferences")
class StudentPreferences(Resource):
    @jwt_required()
    @role_required(Role.STUDENT)
    @ns.doc("get_preferences", security="Bearer")
    def get(self):
        return auto_assignment_controller.get_preferences()

    @jwt_required()
    @role_required(Role.STUDENT)
    @ns.doc("update_preferences", security="Bearer")
    def put(self):
        return auto_assignment_controller.update_preferences()


@ns.route("/analytics")
class AutoAnalytics(Resource):
    @jwt_required()
    @role_required(Role.PARENT, Role.ADMIN)
    @ns.doc("auto_analytics", security="Bearer")
    def get(self):
        return auto_assignment_controller.get_analytics()


@ns.route("/my-tasks")
class StudentAutoTasks(Resource):
    @jwt_required()
    @role_required(Role.STUDENT)
    @ns.doc("student_auto_tasks", security="Bearer")
    def get(self):
        return auto_assignment_controller.get_student_tasks()
