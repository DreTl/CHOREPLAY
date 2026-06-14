"""Analytics request handlers."""
from app.services import analytics_service
from app.utils.helpers import get_current_user
from app.utils.responses import success_response


def dashboard():
    user = get_current_user()
    data = analytics_service.dashboard(user)
    return success_response("Analytics retrieved", data, 200)
