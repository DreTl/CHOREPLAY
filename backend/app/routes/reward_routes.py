from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required

from app.controllers import reward_controller
from app.schemas import reward_models
from app.utils.decorators import role_required
from app.utils.constants import Role

ns = Namespace("rewards", description="Reward catalog & redemption")
models = reward_models(ns)


@ns.route("")
class RewardList(Resource):
    @ns.doc("list_rewards", security="Bearer")
    @jwt_required()
    def get(self):
        return reward_controller.list_rewards()

    @ns.expect(models["reward_input"], validate=False)
    @ns.doc("create_reward", security="Bearer")
    @role_required(Role.PARENT, Role.ADMIN)
    def post(self):
        return reward_controller.create_reward()


@ns.route("/redeem")
class RewardRedeem(Resource):
    @ns.expect(models["redeem_input"], validate=False)
    @ns.doc("redeem_reward", security="Bearer")
    @role_required(Role.STUDENT)
    def post(self):
        return reward_controller.redeem_reward()


@ns.route("/redemptions")
class RewardRedemptions(Resource):
    @ns.doc("list_redemptions", security="Bearer")
    @jwt_required()
    def get(self):
        return reward_controller.list_redemptions()


@ns.route("/<int:reward_id>")
class RewardDetail(Resource):
    @ns.expect(models["reward_input"], validate=False)
    @ns.doc("update_reward", security="Bearer")
    @role_required(Role.PARENT, Role.ADMIN)
    def put(self, reward_id):
        return reward_controller.update_reward(reward_id)

    @ns.doc("delete_reward", security="Bearer")
    @role_required(Role.PARENT, Role.ADMIN)
    def delete(self, reward_id):
        return reward_controller.delete_reward(reward_id)
