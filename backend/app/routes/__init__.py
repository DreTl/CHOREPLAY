"""Route registration: mounts every namespace onto the RESTX Api."""
from .auth_routes import ns as auth_ns
from .chore_routes import ns as chore_ns
from .task_routes import ns as task_ns
from .reward_routes import ns as reward_ns
from .leaderboard_routes import ns as leaderboard_ns
from .notification_routes import ns as notification_ns
from .analytics_routes import ns as analytics_ns
from .admin_routes import ns as admin_ns
from .user_routes import ns as user_ns
from .activity_routes import ns as activity_ns
from .auto_assignment_routes import ns as auto_assignment_ns


def register_namespaces(api):
    api.add_namespace(auth_ns, path="/api/auth")
    api.add_namespace(chore_ns, path="/api/chores")
    api.add_namespace(task_ns, path="/api/tasks")
    api.add_namespace(reward_ns, path="/api/rewards")
    api.add_namespace(leaderboard_ns, path="/api/leaderboard")
    api.add_namespace(notification_ns, path="/api/notifications")
    api.add_namespace(analytics_ns, path="/api/analytics")
    api.add_namespace(admin_ns, path="/api/admin")
    api.add_namespace(user_ns, path="/api/users")
    api.add_namespace(activity_ns, path="/api/activities")
    api.add_namespace(auto_assignment_ns, path="/api/auto-assignment")
