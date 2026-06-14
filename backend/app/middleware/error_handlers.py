"""Centralised error handling producing the standard error envelope."""
import logging

from flask import jsonify
from werkzeug.exceptions import HTTPException
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.utils.exceptions import APIError

logger = logging.getLogger(__name__)


def _envelope(message, status, errors=None):
    body = {"success": False, "message": message}
    if errors is not None:
        body["errors"] = errors
    response = jsonify(body)
    response.status_code = status
    return response


def register_error_handlers(app):
    @app.errorhandler(APIError)
    def handle_api_error(err: APIError):
        return _envelope(err.message, err.status_code, err.errors)

    @app.errorhandler(SQLAlchemyError)
    def handle_db_error(err):
        db.session.rollback()
        logger.exception("Database error")
        return _envelope("A database error occurred", 500)

    @app.errorhandler(HTTPException)
    def handle_http_error(err: HTTPException):
        return _envelope(err.description or err.name, err.code or 500)

    @app.errorhandler(Exception)
    def handle_unexpected(err):
        logger.exception("Unhandled exception")
        return _envelope("Internal server error", 500)
