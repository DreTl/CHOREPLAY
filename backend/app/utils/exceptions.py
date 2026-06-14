"""Domain-level exceptions raised by the service layer.

These are translated into standard error envelopes by the middleware
error handlers, keeping controllers thin.
"""


class APIError(Exception):
    """Base application error carrying an HTTP status code."""

    status_code = 400
    message = "An error occurred"

    def __init__(self, message=None, status_code=None, errors=None):
        super().__init__(message or self.message)
        if message:
            self.message = message
        if status_code:
            self.status_code = status_code
        self.errors = errors


class ValidationError(APIError):
    status_code = 422
    message = "Validation error"


class AuthError(APIError):
    status_code = 401
    message = "Authentication failed"


class ForbiddenError(APIError):
    status_code = 403
    message = "You do not have permission to perform this action"


class NotFoundError(APIError):
    status_code = 404
    message = "Resource not found"


class ConflictError(APIError):
    status_code = 409
    message = "Resource conflict"
