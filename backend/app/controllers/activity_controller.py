"""Activity log handlers."""
from app.services.activity_service import list_recent
from app.utils.helpers import get_current_user
from app.utils.responses import success_response


def recent_activities():
    user = get_current_user()
    items = list_recent(user)
    return success_response("Activities retrieved", {"items": items}, 200)
