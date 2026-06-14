"""JWT lifecycle callbacks: blocklist checks and standardised error bodies."""
from app.extensions import jwt
from app.models import TokenBlocklist


def register_jwt_callbacks(app):
    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload):
        jti = jwt_payload["jti"]
        return TokenBlocklist.query.filter_by(jti=jti).first() is not None

    @jwt.expired_token_loader
    def expired_token(jwt_header, jwt_payload):
        return {"success": False, "message": "Token has expired"}, 401

    @jwt.invalid_token_loader
    def invalid_token(reason):
        return {"success": False, "message": "Invalid token", "errors": {"token": reason}}, 401

    @jwt.unauthorized_loader
    def missing_token(reason):
        return {"success": False, "message": "Authorization token is required"}, 401

    @jwt.revoked_token_loader
    def revoked_token(jwt_header, jwt_payload):
        return {"success": False, "message": "Token has been revoked"}, 401

    @jwt.needs_fresh_token_loader
    def needs_fresh(jwt_header, jwt_payload):
        return {"success": False, "message": "A fresh token is required"}, 401
