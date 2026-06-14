"""SQLAlchemy models. Importing this package registers all models with the
declarative metadata, which Flask-Migrate relies on for autogeneration.
"""
from .user import User
from .student_profile import StudentProfile
from .chore import Chore
from .chore_template import ChoreTemplate
from .student_preference import StudentPreference
from .auto_assignment_settings import AutoAssignmentSettings
from .assignment_history import AssignmentHistory
from .task_proof import TaskProof
from .reward import Reward, RewardRedemption
from .badge import Badge, UserBadge
from .notification import Notification
from .activity_log import ActivityLog
from .token_blocklist import TokenBlocklist
from .user_settings import UserSettings

__all__ = [
    "User",
    "StudentProfile",
    "Chore",
    "ChoreTemplate",
    "StudentPreference",
    "AutoAssignmentSettings",
    "AssignmentHistory",
    "TaskProof",
    "Reward",
    "RewardRedemption",
    "Badge",
    "UserBadge",
    "Notification",
    "ActivityLog",
    "TokenBlocklist",
    "UserSettings",
]
