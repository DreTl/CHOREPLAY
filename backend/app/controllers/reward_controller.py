"""Reward request handlers."""
from flask import request

from app.services import reward_service
from app.utils.helpers import get_current_user
from app.utils.responses import success_response


def list_rewards():
    user = get_current_user()
    data = reward_service.list_rewards(user)
    return success_response("Rewards retrieved", {"rewards": data}, 200)


def create_reward():
    user = get_current_user()
    data = reward_service.create_reward(user, request.get_json(silent=True) or {})
    return success_response("Reward created", {"reward": data}, 201)


def redeem_reward():
    user = get_current_user()
    data = reward_service.redeem_reward(user, request.get_json(silent=True) or {})
    return success_response("Reward redeemed", data, 200)


def list_redemptions():
    user = get_current_user()
    data = reward_service.list_redemptions(user)
    return success_response("Redemptions retrieved", {"redemptions": data}, 200)


def update_reward(reward_id):
    user = get_current_user()
    data = reward_service.update_reward(user, reward_id, request.get_json(silent=True) or {})
    return success_response("Reward updated", {"reward": data}, 200)


def delete_reward(reward_id):
    user = get_current_user()
    reward_service.delete_reward(user, reward_id)
    return success_response("Reward deleted", {}, 200)
