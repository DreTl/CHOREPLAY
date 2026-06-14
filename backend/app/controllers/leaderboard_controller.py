"""Leaderboard request handlers."""
from flask import request

from app.services import leaderboard_service
from app.utils.responses import success_response


def get_leaderboard():
    period = request.args.get("period", "all-time")
    limit = request.args.get("limit", default=20, type=int)
    data = leaderboard_service.get_leaderboard(period, limit)
    return success_response("Leaderboard retrieved", data, 200)
