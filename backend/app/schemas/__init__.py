"""Reusable Flask-RESTX model (schema) factories.

Each factory registers its Swagger models against the provided namespace so
that ``@ns.expect(...)`` works at import time and the generated OpenAPI docs
stay accurate.
"""
from flask_restx import fields


def auth_models(ns):
    return {
        "register": ns.model("RegisterInput", {
            "full_name": fields.String(required=True, example="Alex Johnson"),
            "username": fields.String(required=True, example="alexj"),
            "email": fields.String(required=True, example="alex@example.com"),
            "phone_number": fields.String(example="+1 555-0102"),
            "password": fields.String(required=True, example="password123"),
            "role": fields.String(required=True, enum=["parent", "student"], example="student"),
            "parent_id": fields.Integer(description="Optional parent id for students"),
            "parent_email": fields.String(description="Parent email to link student account"),
            "age": fields.Integer(),
            "school": fields.String(),
        }),
        "login": ns.model("LoginInput", {
            "email": fields.String(required=True, example="parent@choreplay.com"),
            "password": fields.String(required=True, example="password123"),
        }),
        "change_password": ns.model("ChangePasswordInput", {
            "current_password": fields.String(required=True),
            "new_password": fields.String(required=True),
        }),
    }


def chore_models(ns):
    return {
        "chore_input": ns.model("ChoreInput", {
            "title": fields.String(required=True, example="Clean Your Room"),
            "description": fields.String(example="Tidy up and make the bed"),
            "difficulty": fields.String(enum=["Easy", "Medium", "Hard"], example="Easy"),
            "points": fields.Integer(example=25),
            "deadline": fields.String(description="ISO 8601 datetime", example="2026-06-20T18:00:00"),
            "assigned_to": fields.Integer(required=True, example=2),
        }),
        "chore_status": ns.model("ChoreStatusInput", {
            "status": fields.String(
                required=True,
                enum=["Pending", "In Progress", "Completed", "Verified"],
                example="In Progress",
            ),
        }),
    }


def reward_models(ns):
    return {
        "reward_input": ns.model("RewardInput", {
            "title": fields.String(required=True, example="Extra TV Time"),
            "description": fields.String(example="30 minutes of extra screen time"),
            "points_required": fields.Integer(required=True, example=50),
            "icon": fields.String(example="📺"),
        }),
        "redeem_input": ns.model("RedeemInput", {
            "reward_id": fields.Integer(required=True, example=1),
        }),
    }


def profile_models(ns):
    return {
        "profile_input": ns.model("ProfileInput", {
            "full_name": fields.String(example="Alex Johnson"),
            "username": fields.String(example="alexj"),
            "email": fields.String(example="alex@example.com"),
            "phone_number": fields.String(example="+1 555-0102"),
            "avatar": fields.String(),
        }),
        "child_input": ns.model("ChildInput", {
            "full_name": fields.String(required=True),
            "username": fields.String(required=True),
            "email": fields.String(required=True),
            "password": fields.String(required=True),
            "phone_number": fields.String(),
            "age": fields.Integer(),
            "school": fields.String(),
        }),
        "link_child_input": ns.model("LinkChildInput", {
            "email": fields.String(required=True, description="Existing student email"),
        }),
        "settings_input": ns.model("SettingsInput", {
            "email_notifications": fields.Boolean(),
            "push_notifications": fields.Boolean(),
            "weekly_summary": fields.Boolean(),
            "reward_alerts": fields.Boolean(),
        }),
    }
