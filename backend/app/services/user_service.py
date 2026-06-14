"""User profile, directory, children, and settings operations."""
from app.extensions import db
from app.models import User, StudentProfile, UserSettings
from app.utils.constants import Role
from app.utils.exceptions import NotFoundError, ValidationError, ForbiddenError, ConflictError
from app.utils.validators import (
    validate_email, validate_phone, validate_username, validate_password, require_fields,
)
from .activity_service import log_activity


def _get_or_create_settings(user: User) -> UserSettings:
    settings = UserSettings.query.filter_by(user_id=user.id).first()
    if not settings:
        defaults = UserSettings.defaults()
        settings = UserSettings(user_id=user.id, **defaults)
        db.session.add(settings)
        db.session.flush()
    return settings


def update_profile(current_user: User, data: dict) -> dict:
    if "full_name" in data and data["full_name"]:
        current_user.full_name = data["full_name"].strip()
    if "username" in data and data["username"]:
        existing = User.query.filter(User.username == data["username"], User.id != current_user.id).first()
        if existing:
            raise ValidationError("Username is already taken")
        current_user.username = data["username"].strip()
    if "email" in data and data["email"]:
        validate_email(data["email"])
        existing = User.query.filter(User.email == data["email"].lower(), User.id != current_user.id).first()
        if existing:
            raise ValidationError("Email is already registered")
        current_user.email = data["email"].strip().lower()
    phone = data.get("phone_number") or data.get("phone")
    if phone is not None:
        if phone:
            validate_phone(phone)
        current_user.phone_number = phone or None
    if "avatar" in data and data["avatar"]:
        current_user.avatar = data["avatar"]

    log_activity(current_user.id, "Updated profile")
    db.session.commit()
    return current_user.to_dict(include_profile=True)


def list_students(current_user: User) -> list[dict]:
    """Return students visible to the current user (for chore assignment)."""
    query = User.query.filter_by(role=Role.STUDENT)
    if current_user.role == Role.PARENT:
        child_ids = [p.user_id for p in current_user.managed_profiles]
        if not child_ids:
            return []
        query = query.filter(User.id.in_(child_ids))
    return [u.to_dict(include_profile=True) for u in query.order_by(User.full_name).all()]


def list_children(parent: User) -> list[dict]:
    if parent.role != Role.PARENT:
        raise ForbiddenError("Only parents can list children")
    child_ids = [p.user_id for p in parent.managed_profiles]
    if not child_ids:
        return []
    students = User.query.filter(User.id.in_(child_ids)).order_by(User.full_name).all()
    return [u.to_dict(include_profile=True) for u in students]


def create_child(parent: User, data: dict) -> dict:
    """Parent creates a student account linked to their profile."""
    if parent.role != Role.PARENT:
        raise ForbiddenError("Only parents can add children")

    require_fields(data, ["full_name", "username", "email", "password"])
    validate_username(data["username"])
    validate_email(data["email"])
    validate_password(data["password"])

    email = data["email"].strip().lower()
    if User.query.filter_by(email=email).first():
        raise ConflictError("Email is already registered")
    if User.query.filter_by(username=data["username"].strip()).first():
        raise ConflictError("Username is already taken")

    phone = data.get("phone_number") or data.get("phone")
    if phone:
        validate_phone(phone)

    student = User(
        full_name=data["full_name"].strip(),
        username=data["username"].strip(),
        email=email,
        phone_number=phone,
        role=Role.STUDENT,
        avatar=data.get("avatar") or f"https://api.dicebear.com/7.x/avataaars/svg?seed={data['username'].strip()}",
    )
    student.set_password(data["password"])
    db.session.add(student)
    db.session.flush()

    profile = StudentProfile(
        user_id=student.id,
        parent_id=parent.id,
        age=data.get("age"),
        school=data.get("school"),
    )
    db.session.add(profile)
    log_activity(parent.id, f"Added child {student.full_name}")
    log_activity(student.id, f"Linked to parent {parent.full_name}")
    db.session.commit()
    return student.to_dict(include_profile=True)


def link_child(parent: User, data: dict) -> dict:
    """Link an existing student account to this parent by email."""
    if parent.role != Role.PARENT:
        raise ForbiddenError("Only parents can link children")

    email = (data.get("email") or data.get("student_email") or "").strip().lower()
    if not email:
        raise ValidationError("Student email is required")

    student = User.query.filter_by(email=email, role=Role.STUDENT).first()
    if not student:
        raise NotFoundError("Student account not found with that email")

    profile = StudentProfile.query.filter_by(user_id=student.id).first()
    if profile and profile.parent_id and profile.parent_id != parent.id:
        raise ConflictError("This student is already linked to another parent")

    if not profile:
        profile = StudentProfile(user_id=student.id, parent_id=parent.id)
        db.session.add(profile)
    else:
        profile.parent_id = parent.id

    log_activity(parent.id, f"Linked student {student.full_name}")
    db.session.commit()
    return student.to_dict(include_profile=True)


def get_settings(user: User) -> dict:
    settings = _get_or_create_settings(user)
    db.session.commit()
    return settings.to_dict()


def update_settings(user: User, data: dict) -> dict:
    settings = _get_or_create_settings(user)
    for key in ("email_notifications", "push_notifications", "weekly_summary", "reward_alerts"):
        if key in data:
            setattr(settings, key, bool(data[key]))
    log_activity(user.id, "Updated notification settings")
    db.session.commit()
    return settings.to_dict()


def link_student_to_parent(student_id: int, parent_id: int) -> dict:
    student = User.query.get(student_id)
    parent = User.query.get(parent_id)
    if not student or student.role != Role.STUDENT:
        raise NotFoundError("Student not found")
    if not parent or parent.role != Role.PARENT:
        raise NotFoundError("Parent not found")

    profile = StudentProfile.query.filter_by(user_id=student.id).first()
    if not profile:
        profile = StudentProfile(user_id=student.id, parent_id=parent.id)
        db.session.add(profile)
    else:
        profile.parent_id = parent.id
    db.session.commit()
    return student.to_dict(include_profile=True)
