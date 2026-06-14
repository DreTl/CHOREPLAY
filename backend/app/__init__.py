"""Application factory for the CHOREPLAY backend."""
import os
import logging

from flask import Flask, jsonify, send_from_directory
from flask_restx import Api

from config import get_config
from app.extensions import db, migrate, jwt, cors, bcrypt


def create_app(config_object=None):
    app = Flask(__name__)
    app.config.from_object(config_object or get_config())

    logging.basicConfig(level=logging.INFO)

    _init_extensions(app)
    _register_api(app)
    _register_middleware(app)
    _register_misc_routes(app)

    from app.commands import register_commands
    register_commands(app)

    if not app.config.get("TESTING"):
        from app.scheduler import init_scheduler
        init_scheduler(app)

    return app


def _init_extensions(app):
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    bcrypt.init_app(app)

    origins = app.config["CORS_ORIGINS"]
    origins = "*" if origins == "*" else [o.strip() for o in origins.split(",") if o.strip()]
    cors.init_app(app, resources={r"/api/*": {"origins": origins}}, supports_credentials=True)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)


def _register_api(app):
    authorizations = {
        "Bearer": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "JWT access token. Format: **Bearer &lt;token&gt;**",
        }
    }
    api = Api(
        app,
        version="1.0",
        title="CHOREPLAY API",
        description="Gamified household chore management REST API",
        doc="/api/docs",
        prefix="",
        authorizations=authorizations,
        security="Bearer",
    )

    # Import models so SQLAlchemy + Flask-Migrate are aware of them.
    # (aliased to avoid rebinding the local ``app`` parameter)
    import app.models as _models  # noqa: F401

    from app.routes import register_namespaces
    register_namespaces(api)

    _register_api_error_handlers(api)
    app.extensions["restx_api"] = api


def _register_api_error_handlers(api):
    """RESTX intercepts exceptions raised inside resources, so domain errors
    must be translated here to keep the standard response envelope."""
    from werkzeug.exceptions import HTTPException
    from sqlalchemy.exc import SQLAlchemyError
    from app.utils.exceptions import APIError

    @api.errorhandler(APIError)
    def handle_api_error(err):
        body = {"success": False, "message": err.message}
        if err.errors is not None:
            body["errors"] = err.errors
        return body, err.status_code

    @api.errorhandler(SQLAlchemyError)
    def handle_db_error(err):
        db.session.rollback()
        return {"success": False, "message": "A database error occurred"}, 500

    @api.errorhandler(HTTPException)
    def handle_http_error(err):
        return {"success": False, "message": err.description or err.name}, err.code or 500

    @api.errorhandler(Exception)
    def handle_unexpected(err):
        return {"success": False, "message": "Internal server error"}, 500


def _register_middleware(app):
    from app.middleware import register_error_handlers, register_jwt_callbacks
    register_jwt_callbacks(app)
    register_error_handlers(app)


def _register_misc_routes(app):
    @app.get("/health")
    def health():
        return jsonify({"success": True, "message": "CHOREPLAY API is healthy", "data": {"status": "ok"}})

    @app.get("/uploads/proofs/<path:filename>")
    def serve_proof(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)
