"""Standardised JSON response envelopes.

Success:  {"success": true,  "message": "...", "data": {...}}
Error:    {"success": false, "message": "...", "errors": {...}}
"""


def success_response(message="Operation successful", data=None, status_code=200):
    payload = {"success": True, "message": message, "data": data if data is not None else {}}
    return payload, status_code


def error_response(message="An error occurred", status_code=400, errors=None):
    payload = {"success": False, "message": message}
    if errors is not None:
        payload["errors"] = errors
    return payload, status_code
