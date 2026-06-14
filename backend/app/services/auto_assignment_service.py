"""Intelligent auto-chore assignment engine."""
import random
from datetime import datetime, timedelta, timezone, date

from app.extensions import db
from app.models import (
    User, Chore, StudentProfile, ChoreTemplate,
    StudentPreference, AutoAssignmentSettings, AssignmentHistory,
)
from app.utils.constants import (
    Role, ChoreStatus, Difficulty, AssignmentMode,
    AssignmentFrequency, AssignmentSource, ChoreCategory,
    DEFAULT_CHORE_TEMPLATES, Difficulty as Diff,
)
from app.utils.exceptions import NotFoundError, ForbiddenError, ValidationError
from app.utils.validators import require_fields
from .activity_service import log_activity, push_notification


DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def _utcnow():
    return datetime.now(timezone.utc)


def _today():
    return _utcnow().date()


def _end_of_day(dt=None):
    base = dt or _utcnow()
    return datetime(base.year, base.month, base.day, 23, 59, 59, tzinfo=timezone.utc)


def _get_child_ids(parent: User) -> list[int]:
    return [p.user_id for p in parent.managed_profiles]


def _get_or_create_settings(parent: User) -> AutoAssignmentSettings:
    settings = AutoAssignmentSettings.query.filter_by(parent_id=parent.id).first()
    if not settings:
        settings = AutoAssignmentSettings(parent_id=parent.id)
        db.session.add(settings)
        db.session.flush()
    return settings


def _get_or_create_preference(student_id: int) -> StudentPreference:
    pref = StudentPreference.query.filter_by(student_id=student_id).first()
    if not pref:
        pref = StudentPreference(student_id=student_id)
        db.session.add(pref)
        db.session.flush()
    return pref


def _student_completion_rate(student_id: int) -> float:
    total = Chore.query.filter_by(assigned_to=student_id).count()
    if not total:
        return 0.5
    verified = Chore.query.filter_by(assigned_to=student_id, status=ChoreStatus.VERIFIED).count()
    return verified / total


def _student_today_count(student_id: int) -> int:
    today = _today()
    start = datetime(today.year, today.month, today.day, tzinfo=timezone.utc)
    end = start + timedelta(days=1)
    return Chore.query.filter(
        Chore.assigned_to == student_id,
        Chore.created_at >= start,
        Chore.created_at < end,
        Chore.status != ChoreStatus.VERIFIED,
    ).count()


def _student_pending_count(student_id: int) -> int:
    return Chore.query.filter(
        Chore.assigned_to == student_id,
        Chore.status.in_([ChoreStatus.PENDING, ChoreStatus.IN_PROGRESS]),
    ).count()


def _is_student_available(student: User, pref: StudentPreference) -> bool:
    today_name = DAY_NAMES[_today().weekday()]
    if today_name in pref.days_list:
        return False
    max_daily = pref.max_daily_tasks or 3
    return _student_today_count(student.id) < max_daily


def _age_suitable(profile: StudentProfile | None, template: ChoreTemplate) -> bool:
    if not profile or profile.age is None:
        return True
    min_age = template.minimum_age or 0
    max_age = template.maximum_age or 99
    return min_age <= profile.age <= max_age


def _difficulty_suitability(profile: StudentProfile | None, pref: StudentPreference, template: ChoreTemplate) -> float:
    skill_map = {"Beginner": 0.3, "Intermediate": 0.6, "Advanced": 0.9, "Expert": 1.0}
    skill = skill_map.get(pref.skill_level, 0.5)
    diff_map = {Difficulty.EASY: 0.3, Difficulty.MEDIUM: 0.6, Difficulty.HARD: 0.9}
    diff = diff_map.get(template.difficulty, 0.5)
    gap = abs(skill - diff)
    return max(0.0, 1.0 - gap)


def _fairness_score(student_id: int, all_student_ids: list[int]) -> float:
    if not all_student_ids:
        return 1.0
    counts = [_student_pending_count(sid) + _student_today_count(sid) for sid in all_student_ids]
    max_count = max(counts) if counts else 0
    student_count = _student_pending_count(student_id) + _student_today_count(student_id)
    if max_count == 0:
        return 1.0
    return 1.0 - (student_count / (max_count + 1))


def _streak_score(profile: StudentProfile | None) -> float:
    if not profile:
        return 0.0
    return min(1.0, (profile.current_streak or 0) / 30)


def _calculate_score(student: User, template: ChoreTemplate, all_student_ids: list[int]) -> float:
    profile = student.student_profile
    pref = _get_or_create_preference(student.id)
    fairness = _fairness_score(student.id, all_student_ids)
    completion = _student_completion_rate(student.id)
    streak = _streak_score(profile)
    difficulty_fit = _difficulty_suitability(profile, pref, template)
    rand = random.random()
    return (
        0.40 * fairness
        + 0.25 * completion
        + 0.20 * streak
        + 0.10 * difficulty_fit
        + 0.05 * rand
    )


def _template_due_today(template: ChoreTemplate, settings: AutoAssignmentSettings) -> bool:
    freq = settings.assignment_frequency or template.frequency or AssignmentFrequency.DAILY
    if freq == AssignmentFrequency.DAILY:
        return True
    if freq == AssignmentFrequency.WEEKLY:
        return _today().weekday() == 0
    if freq == AssignmentFrequency.MONTHLY:
        return _today().day == 1
    return template.frequency == AssignmentFrequency.DAILY


def _already_assigned_today(student_id: int, template_id: int) -> bool:
    today = _today()
    start = datetime(today.year, today.month, today.day, tzinfo=timezone.utc)
    end = start + timedelta(days=1)
    return AssignmentHistory.query.filter(
        AssignmentHistory.student_id == student_id,
        AssignmentHistory.template_id == template_id,
        AssignmentHistory.assigned_at >= start,
        AssignmentHistory.assigned_at < end,
    ).count() > 0


def _last_assigned_student(template_id: int, parent_id: int) -> int | None:
    last = (
        AssignmentHistory.query.filter_by(parent_id=parent_id, template_id=template_id)
        .order_by(AssignmentHistory.assigned_at.desc())
        .first()
    )
    return last.student_id if last else None


def _eligible_templates(parent: User, settings: AutoAssignmentSettings) -> list[ChoreTemplate]:
    templates = ChoreTemplate.query.filter(
        db.or_(ChoreTemplate.parent_id == parent.id, ChoreTemplate.parent_id.is_(None)),
        ChoreTemplate.is_active.is_(True),
    ).all()
    return [t for t in templates if _template_due_today(t, settings)]


def _eligible_students(parent: User, settings: AutoAssignmentSettings) -> list[User]:
    child_ids = _get_child_ids(parent)
    if not child_ids:
        return []
    students = User.query.filter(User.id.in_(child_ids), User.role == Role.STUDENT).all()
    eligible = []
    for student in students:
        pref = _get_or_create_preference(student.id)
        if not _is_student_available(student, pref):
            continue
        max_daily = min(pref.max_daily_tasks, settings.max_tasks_per_day)
        if _student_today_count(student.id) >= max_daily:
            continue
        eligible.append(student)
    return eligible


def _pick_student_smart(students: list[User], template: ChoreTemplate) -> tuple[User, float]:
    ids = [s.id for s in students]
    scored = [(s, _calculate_score(s, template, ids)) for s in students]
    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[0]


def _pick_student_rotation(students: list[User], settings: AutoAssignmentSettings) -> User:
    if not students:
        raise ValidationError("No eligible students for rotation")
    idx = settings.rotation_index % len(students)
    return students[idx]


def _pick_student_random(students: list[User], template: ChoreTemplate, parent_id: int) -> User:
    last_id = _last_assigned_student(template.id, parent_id)
    pool = [s for s in students if s.id != last_id] or students
    return random.choice(pool)


def _pick_student_priority(students: list[User]) -> User:
    def priority_key(s):
        profile = s.student_profile
        age = profile.age if profile and profile.age else 0
        rate = _student_completion_rate(s.id)
        return (rate, age, s.points or 0)

    return max(students, key=priority_key)


def _pick_student(
    mode: str, students: list[User], template: ChoreTemplate,
    settings: AutoAssignmentSettings, parent_id: int,
) -> tuple[User, float]:
    if not students:
        raise ValidationError("No eligible students available")

    if mode == AssignmentMode.ROTATION:
        student = _pick_student_rotation(students, settings)
        return student, 0.0
    if mode == AssignmentMode.RANDOM:
        return _pick_student_random(students, template, parent_id), random.random()
    if mode == AssignmentMode.PRIORITY:
        return _pick_student_priority(students), 0.0
    return _pick_student_smart(students, template)


def _create_assignment(
    parent: User,
    student: User,
    template: ChoreTemplate,
    settings: AutoAssignmentSettings,
    score: float,
) -> dict:
    points = template.points or Difficulty.POINTS.get(template.difficulty, 10)
    chore = Chore(
        title=template.title,
        description=template.description,
        category=template.category,
        difficulty=template.difficulty,
        points=points,
        estimated_duration=template.estimated_duration,
        deadline=_end_of_day(),
        assigned_by=parent.id,
        assigned_to=student.id,
        status=ChoreStatus.PENDING,
        assignment_source=AssignmentSource.AUTO,
        template_id=template.id,
    )
    db.session.add(chore)
    db.session.flush()

    history = AssignmentHistory(
        parent_id=parent.id,
        student_id=student.id,
        template_id=template.id,
        chore_id=chore.id,
        assignment_score=round(score, 4),
        assignment_mode=settings.assignment_mode,
        category=template.category,
    )
    db.session.add(history)

    log_activity(parent.id, f"Auto-assigned '{template.title}' to {student.full_name}")
    push_notification(
        student.id,
        "New Auto-Assigned Chore",
        f"You have a new task: {template.title} ({points} pts)",
        category="automation",
    )
    push_notification(
        parent.id,
        "Auto Assignment Complete",
        f"'{template.title}' assigned to {student.full_name}",
        category="automation",
    )

    return chore.to_dict()


def generate_assignments(parent: User, manual: bool = False) -> dict:
    if parent.role not in (Role.PARENT, Role.ADMIN):
        raise ForbiddenError("Only parents can generate auto assignments")

    settings = _get_or_create_settings(parent)
    if not settings.enabled and not manual:
        raise ValidationError("Auto assignment is disabled. Enable it first or use manual override.")

    students = _eligible_students(parent, settings)
    if not students:
        return {"assigned": [], "skipped": [], "message": "No eligible students available today"}

    templates = _eligible_templates(parent, settings)
    if not templates:
        return {"assigned": [], "skipped": [], "message": "No chore templates due today"}

    assigned = []
    skipped = []
    mode = settings.assignment_mode or AssignmentMode.SMART
    max_per_student = settings.max_tasks_per_day

    for template in templates:
        available = [
            s for s in students
            if _student_today_count(s.id) < min(
                _get_or_create_preference(s.id).max_daily_tasks, max_per_student
            )
        ]
        if not available:
            skipped.append({"template": template.title, "reason": "All students at daily limit"})
            continue

        if not settings.allow_repeated_tasks:
            available = [s for s in available if not _already_assigned_today(s.id, template.id)]
            if not available:
                skipped.append({"template": template.title, "reason": "Already assigned today"})
                continue

        age_ok = [s for s in available if _age_suitable(s.student_profile, template)]
        if not age_ok:
            skipped.append({"template": template.title, "reason": "No age-suitable students"})
            continue

        try:
            student, score = _pick_student(mode, age_ok, template, settings, parent.id)
            chore_dict = _create_assignment(parent, student, template, settings, score)
            assigned.append(chore_dict)
            if mode == AssignmentMode.ROTATION:
                settings.rotation_index = (settings.rotation_index + 1) % max(len(students), 1)
        except ValidationError as exc:
            skipped.append({"template": template.title, "reason": str(exc)})

    settings.last_run_at = _utcnow()
    settings.next_run_at = _compute_next_run(settings)
    db.session.commit()

    return {
        "assigned": assigned,
        "skipped": skipped,
        "count": len(assigned),
        "mode": mode,
        "next_run_at": settings.next_run_at.isoformat() if settings.next_run_at else None,
    }


def _compute_next_run(settings: AutoAssignmentSettings) -> datetime:
    tomorrow = _today() + timedelta(days=1)
    return datetime(tomorrow.year, tomorrow.month, tomorrow.day, 8, 0, 0, tzinfo=timezone.utc)


def get_settings(parent: User) -> dict:
    settings = _get_or_create_settings(parent)
    db.session.commit()
    templates = ChoreTemplate.query.filter(
        db.or_(ChoreTemplate.parent_id == parent.id, ChoreTemplate.parent_id.is_(None)),
        ChoreTemplate.is_active.is_(True),
    ).count()
    students = len(_get_child_ids(parent))
    return {
        **settings.to_dict(),
        "template_count": templates,
        "student_count": students,
        "next_assignment_time": "08:00 AM daily",
    }


def update_settings(parent: User, data: dict) -> dict:
    settings = _get_or_create_settings(parent)
    if "enabled" in data:
        settings.enabled = bool(data["enabled"])
    if "assignment_mode" in data:
        settings.assignment_mode = data["assignment_mode"]
    if "assignment_frequency" in data:
        settings.assignment_frequency = data["assignment_frequency"]
    if "max_tasks_per_day" in data:
        settings.max_tasks_per_day = int(data["max_tasks_per_day"])
    if "allow_repeated_tasks" in data:
        settings.allow_repeated_tasks = bool(data["allow_repeated_tasks"])
    if "fairness_mode" in data:
        settings.fairness_mode = data["fairness_mode"]
    if "require_approval" in data:
        settings.require_approval = bool(data["require_approval"])
    settings.next_run_at = _compute_next_run(settings)
    db.session.commit()
    return get_settings(parent)


def toggle_automation(parent: User, enabled: bool | None = None) -> dict:
    settings = _get_or_create_settings(parent)
    settings.enabled = not settings.enabled if enabled is None else bool(enabled)
    db.session.commit()
    return get_settings(parent)


def get_history(parent: User, page: int = 1, per_page: int = 20) -> dict:
    query = AssignmentHistory.query.filter_by(parent_id=parent.id).order_by(
        AssignmentHistory.assigned_at.desc()
    )
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return {
        "items": [h.to_dict() for h in pagination.items],
        "total": pagination.total,
        "page": pagination.page,
        "pages": pagination.pages,
    }


def get_student_auto_tasks(student: User) -> dict:
    today = _today()
    start = datetime(today.year, today.month, today.day, tzinfo=timezone.utc)
    end = start + timedelta(days=1)
    chores = Chore.query.filter(
        Chore.assigned_to == student.id,
        Chore.assignment_source == AssignmentSource.AUTO,
        Chore.created_at >= start,
        Chore.created_at < end,
    ).all()
    total_duration = sum(c.estimated_duration or 15 for c in chores)
    total_points = sum(c.points for c in chores)
    completed = sum(1 for c in chores if c.status in (ChoreStatus.COMPLETED, ChoreStatus.VERIFIED))
    return {
        "tasks": [c.to_dict() for c in chores],
        "summary": {
            "total_tasks": len(chores),
            "completed": completed,
            "estimated_minutes": total_duration,
            "points_available": total_points,
            "progress_percent": round(completed / len(chores) * 100) if chores else 0,
        },
    }


def list_templates(parent: User) -> list[dict]:
    templates = ChoreTemplate.query.filter(
        db.or_(ChoreTemplate.parent_id == parent.id, ChoreTemplate.parent_id.is_(None)),
    ).order_by(ChoreTemplate.category, ChoreTemplate.title).all()
    return [t.to_dict() for t in templates]


def create_template(parent: User, data: dict) -> dict:
    require_fields(data, ["title", "category", "difficulty", "points"])
    template = ChoreTemplate(
        parent_id=parent.id,
        title=data["title"].strip(),
        description=data.get("description"),
        category=data["category"],
        difficulty=data["difficulty"],
        points=int(data["points"]),
        estimated_duration=int(data.get("estimated_duration") or 15),
        minimum_age=int(data.get("minimum_age") or 5),
        maximum_age=int(data.get("maximum_age") or 18),
        frequency=data.get("frequency") or AssignmentFrequency.DAILY,
        is_active=bool(data.get("is_active", True)),
    )
    db.session.add(template)
    log_activity(parent.id, f"Created template '{template.title}'")
    db.session.commit()
    return template.to_dict()


def update_template(parent: User, template_id: int, data: dict) -> dict:
    template = ChoreTemplate.query.get(template_id)
    if not template:
        raise NotFoundError("Template not found")
    if template.parent_id not in (None, parent.id) and parent.role != Role.ADMIN:
        raise ForbiddenError("You cannot edit this template")

    for field, attr in [
        ("title", "title"), ("description", "description"), ("category", "category"),
        ("difficulty", "difficulty"), ("frequency", "frequency"),
    ]:
        if field in data and data[field] is not None:
            setattr(template, attr, data[field].strip() if isinstance(data[field], str) else data[field])
    for field in ("points", "estimated_duration", "minimum_age", "maximum_age"):
        if field in data and data[field] is not None:
            setattr(template, field, int(data[field]))
    if "is_active" in data:
        template.is_active = bool(data["is_active"])

    log_activity(parent.id, f"Updated template '{template.title}'")
    db.session.commit()
    return template.to_dict()


def delete_template(parent: User, template_id: int) -> None:
    template = ChoreTemplate.query.get(template_id)
    if not template:
        raise NotFoundError("Template not found")
    if template.parent_id not in (None, parent.id) and parent.role != Role.ADMIN:
        raise ForbiddenError("You cannot delete this template")
    if template.parent_id is None:
        raise ForbiddenError("System templates cannot be deleted")

    title = template.title
    db.session.delete(template)
    log_activity(parent.id, f"Deleted template '{title}'")
    db.session.commit()


def get_student_preferences(student: User) -> dict:
    if student.role != Role.STUDENT:
        raise ForbiddenError("Only students have preferences")
    pref = _get_or_create_preference(student.id)
    db.session.commit()
    return pref.to_dict()


def update_student_preferences(student: User, data: dict) -> dict:
    if student.role != Role.STUDENT:
        raise ForbiddenError("Only students can update preferences")
    pref = _get_or_create_preference(student.id)

    if "favorite_categories" in data:
        pref.categories_list = data["favorite_categories"] or []
    if "unavailable_days" in data:
        pref.days_list = data["unavailable_days"] or []
    if "max_daily_tasks" in data:
        pref.max_daily_tasks = max(1, min(10, int(data["max_daily_tasks"])))
    if "skill_level" in data:
        pref.skill_level = data["skill_level"]

    log_activity(student.id, "Updated chore preferences")
    db.session.commit()
    return pref.to_dict()


def seed_default_templates(parent_id: int | None = None):
    for tpl in DEFAULT_CHORE_TEMPLATES:
        exists = ChoreTemplate.query.filter_by(title=tpl["title"], parent_id=parent_id).first()
        if not exists:
            db.session.add(ChoreTemplate(parent_id=parent_id, **tpl))
    db.session.commit()


def get_analytics(parent: User) -> dict:
    child_ids = _get_child_ids(parent)
    if not child_ids:
        child_ids = [-1]

    today = _today()
    week_ago = today - timedelta(days=7)
    start_week = datetime(week_ago.year, week_ago.month, week_ago.day, tzinfo=timezone.utc)

    auto_today = Chore.query.filter(
        Chore.assignment_source == AssignmentSource.AUTO,
        Chore.assigned_to.in_(child_ids),
        Chore.created_at >= datetime(today.year, today.month, today.day, tzinfo=timezone.utc),
    ).count()

    auto_week = Chore.query.filter(
        Chore.assignment_source == AssignmentSource.AUTO,
        Chore.assigned_to.in_(child_ids),
        Chore.created_at >= start_week,
    ).count()

    manual_week = Chore.query.filter(
        Chore.assignment_source == AssignmentSource.MANUAL,
        Chore.assigned_to.in_(child_ids),
        Chore.created_at >= start_week,
    ).count()

    student_activity = []
    for sid in child_ids:
        if sid < 0:
            continue
        student = User.query.get(sid)
        if not student:
            continue
        verified = Chore.query.filter_by(assigned_to=sid, status=ChoreStatus.VERIFIED).count()
        auto_count = Chore.query.filter_by(assigned_to=sid, assignment_source=AssignmentSource.AUTO).count()
        student_activity.append({
            "student_id": sid,
            "name": student.full_name,
            "verified": verified,
            "auto_assigned": auto_count,
            "completion_rate": round(_student_completion_rate(sid) * 100, 1),
            "streak": student.student_profile.current_streak if student.student_profile else 0,
        })

    most_active = max(student_activity, key=lambda x: x["verified"], default=None)
    least_active = min(student_activity, key=lambda x: x["verified"], default=None) if student_activity else None

    category_rows = (
        db.session.query(Chore.category, db.func.count(Chore.id))
        .filter(Chore.assigned_to.in_(child_ids), Chore.assignment_source == AssignmentSource.AUTO)
        .group_by(Chore.category)
        .all()
    )

    return {
        "auto_assigned_today": auto_today,
        "auto_assigned_week": auto_week,
        "manual_assigned_week": manual_week,
        "most_active_student": most_active,
        "least_active_student": least_active,
        "student_activity": student_activity,
        "category_distribution": {
            "labels": [r[0] or "Other" for r in category_rows],
            "datasets": [{"label": "Auto Tasks", "data": [r[1] for r in category_rows]}],
        },
        "assignment_vs_manual": {
            "labels": ["Auto", "Manual"],
            "datasets": [{"label": "This Week", "data": [auto_week, manual_week]}],
        },
    }


def run_scheduled_assignments():
    """Called by APScheduler at 08:00 daily."""
    parents = User.query.filter_by(role=Role.PARENT).all()
    results = []
    for parent in parents:
        settings = AutoAssignmentSettings.query.filter_by(parent_id=parent.id, enabled=True).first()
        if not settings:
            continue
        try:
            result = generate_assignments(parent, manual=False)
            results.append({"parent_id": parent.id, "count": result.get("count", 0)})
        except Exception as exc:
            results.append({"parent_id": parent.id, "error": str(exc)})
    return results
