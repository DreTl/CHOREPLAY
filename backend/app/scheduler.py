"""APScheduler integration for daily auto-assignment at 08:00."""
import logging
import os

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger

logger = logging.getLogger(__name__)
_scheduler = None


def init_scheduler(app):
    """Start the background scheduler once per process."""
    global _scheduler

    if app.config.get("TESTING"):
        return None

    if os.getenv("DISABLE_SCHEDULER", "").lower() in ("1", "true", "yes"):
        logger.info("Scheduler disabled via DISABLE_SCHEDULER")
        return None

    if _scheduler is not None:
        return _scheduler

    _scheduler = BackgroundScheduler(timezone="UTC")

    def _daily_job():
        with app.app_context():
            from app.services.auto_assignment_service import run_scheduled_assignments
            try:
                results = run_scheduled_assignments()
                logger.info("Daily auto-assignment completed: %s", results)
            except Exception:
                logger.exception("Daily auto-assignment failed")

    _scheduler.add_job(
        _daily_job,
        CronTrigger(hour=8, minute=0),
        id="daily_auto_assignment",
        replace_existing=True,
        misfire_grace_time=3600,
    )
    _scheduler.start()
    logger.info("APScheduler started — daily auto-assignment at 08:00 UTC")
    return _scheduler


def shutdown_scheduler():
    global _scheduler
    if _scheduler:
        _scheduler.shutdown(wait=False)
        _scheduler = None
