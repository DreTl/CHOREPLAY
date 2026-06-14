"""Shared constants: roles, statuses, gamification levels."""


class Role:
    PARENT = "parent"
    STUDENT = "student"
    ADMIN = "admin"

    ALL = (PARENT, STUDENT, ADMIN)
    REGISTERABLE = (PARENT, STUDENT)


class ChoreStatus:
    PENDING = "Pending"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"
    VERIFIED = "Verified"

    ALL = (PENDING, IN_PROGRESS, COMPLETED, VERIFIED)

    # Allowed forward transitions for the chore workflow.
    TRANSITIONS = {
        PENDING: (IN_PROGRESS, COMPLETED),
        IN_PROGRESS: (COMPLETED,),
        COMPLETED: (VERIFIED, IN_PROGRESS),
        VERIFIED: (),
    }


class Difficulty:
    EASY = "Easy"
    MEDIUM = "Medium"
    HARD = "Hard"

    ALL = (EASY, MEDIUM, HARD)

    POINTS = {EASY: 5, MEDIUM: 15, HARD: 30}


class ChoreCategory:
    CLEANING = "Cleaning"
    KITCHEN = "Kitchen"
    LAUNDRY = "Laundry"
    GARDENING = "Gardening"
    SHOPPING = "Shopping"
    PET_CARE = "Pet Care"
    BEDROOM = "Bedroom"
    BATHROOM = "Bathroom"
    OUTDOOR = "Outdoor"
    STUDY = "Study Responsibilities"

    ALL = (
        CLEANING, KITCHEN, LAUNDRY, GARDENING, SHOPPING,
        PET_CARE, BEDROOM, BATHROOM, OUTDOOR, STUDY,
    )


class AssignmentMode:
    SMART = "smart"
    ROTATION = "rotation"
    RANDOM = "random"
    PRIORITY = "priority"

    ALL = (SMART, ROTATION, RANDOM, PRIORITY)


class AssignmentFrequency:
    DAILY = "Daily"
    WEEKLY = "Weekly"
    MONTHLY = "Monthly"

    ALL = (DAILY, WEEKLY, MONTHLY)


class FairnessMode:
    BALANCED = "balanced"
    STRICT = "strict"
    RELAXED = "relaxed"

    ALL = (BALANCED, STRICT, RELAXED)


class AssignmentSource:
    MANUAL = "manual"
    AUTO = "auto"

    ALL = (MANUAL, AUTO)


# Streak bonus points awarded on verification.
STREAK_BONUSES = {3: 10, 7: 25, 30: 100}


# Default chore templates seeded for new parents.
DEFAULT_CHORE_TEMPLATES = [
    {"title": "Wash Dishes", "description": "Clean all dishes after meals", "category": ChoreCategory.KITCHEN, "difficulty": Difficulty.EASY, "points": 5, "estimated_duration": 15, "minimum_age": 6, "frequency": AssignmentFrequency.DAILY},
    {"title": "Sweep Compound", "description": "Sweep the outdoor compound area", "category": ChoreCategory.OUTDOOR, "difficulty": Difficulty.MEDIUM, "points": 15, "estimated_duration": 25, "minimum_age": 8, "frequency": AssignmentFrequency.WEEKLY},
    {"title": "Clean Bedroom", "description": "Tidy and organize your bedroom", "category": ChoreCategory.BEDROOM, "difficulty": Difficulty.EASY, "points": 5, "estimated_duration": 20, "minimum_age": 5, "frequency": AssignmentFrequency.DAILY},
    {"title": "Do Laundry", "description": "Sort, wash, and fold laundry", "category": ChoreCategory.LAUNDRY, "difficulty": Difficulty.MEDIUM, "points": 15, "estimated_duration": 30, "minimum_age": 10, "frequency": AssignmentFrequency.WEEKLY},
    {"title": "Feed Pets", "description": "Feed and water household pets", "category": ChoreCategory.PET_CARE, "difficulty": Difficulty.EASY, "points": 5, "estimated_duration": 10, "minimum_age": 6, "frequency": AssignmentFrequency.DAILY},
    {"title": "Clean Bathroom", "description": "Wipe surfaces and clean the bathroom", "category": ChoreCategory.BATHROOM, "difficulty": Difficulty.HARD, "points": 30, "estimated_duration": 35, "minimum_age": 12, "frequency": AssignmentFrequency.WEEKLY},
    {"title": "Water Garden", "description": "Water plants and check the garden", "category": ChoreCategory.GARDENING, "difficulty": Difficulty.EASY, "points": 5, "estimated_duration": 15, "minimum_age": 7, "frequency": AssignmentFrequency.DAILY},
    {"title": "Organize Books", "description": "Organize study materials and books", "category": ChoreCategory.STUDY, "difficulty": Difficulty.EASY, "points": 5, "estimated_duration": 15, "minimum_age": 6, "frequency": AssignmentFrequency.WEEKLY},
    {"title": "Take Out Trash", "description": "Collect and take out household trash", "category": ChoreCategory.CLEANING, "difficulty": Difficulty.MEDIUM, "points": 15, "estimated_duration": 10, "minimum_age": 8, "frequency": AssignmentFrequency.DAILY},
    {"title": "Help Prepare Dinner", "description": "Assist with meal preparation", "category": ChoreCategory.KITCHEN, "difficulty": Difficulty.MEDIUM, "points": 15, "estimated_duration": 30, "minimum_age": 10, "frequency": AssignmentFrequency.WEEKLY},
]


# Gamification levels ordered by the points required to reach them.
LEVELS = [
    ("Beginner", 0),
    ("Bronze", 100),
    ("Silver", 250),
    ("Gold", 500),
    ("Diamond", 1000),
]


def level_for_points(points: int) -> str:
    """Return the highest level the given point total qualifies for."""
    current = LEVELS[0][0]
    for name, threshold in LEVELS:
        if points >= threshold:
            current = name
        else:
            break
    return current


# Seed definitions for default badges. ``rule`` is interpreted by the
# gamification service. ``threshold`` is the count/points required.
DEFAULT_BADGES = [
    {"title": "Responsible Kid", "icon": "⭐", "description": "Complete 5 verified chores", "rule": "verified_count", "threshold": 5},
    {"title": "Cleaning Hero", "icon": "🧹", "description": "Complete 10 verified chores", "rule": "verified_count", "threshold": 10},
    {"title": "Laundry Champion", "icon": "👕", "description": "Complete 15 verified chores", "rule": "verified_count", "threshold": 15},
    {"title": "Kitchen Master", "icon": "👨‍🍳", "description": "Complete 25 verified chores", "rule": "verified_count", "threshold": 25},
    {"title": "Super Helper", "icon": "🦸", "description": "Earn 500 total points", "rule": "points", "threshold": 500},
]

# Seed definitions for default rewards.
DEFAULT_REWARDS = [
    {"title": "Extra TV Time", "description": "30 minutes of extra screen time", "points_required": 50},
    {"title": "Pocket Money", "description": "Receive an allowance bonus", "points_required": 150},
    {"title": "Favorite Meal", "description": "Pick dinner for the family", "points_required": 100},
    {"title": "Weekend Outing", "description": "Choose a family activity", "points_required": 200},
]
