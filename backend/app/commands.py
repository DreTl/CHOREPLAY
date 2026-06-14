"""Custom Flask CLI commands (seeding, admin creation)."""
import click
from flask.cli import with_appcontext

from app.extensions import db
from app.models import User, Badge, Reward
from app.utils.constants import Role, DEFAULT_BADGES, DEFAULT_REWARDS


def register_commands(app):
    app.cli.add_command(seed_command)
    app.cli.add_command(create_admin_command)


@click.command("seed")
@with_appcontext
def seed_command():
    """Seed default badges and rewards (idempotent)."""
    created_badges = 0
    for b in DEFAULT_BADGES:
        if not Badge.query.filter_by(title=b["title"]).first():
            db.session.add(Badge(**b))
            created_badges += 1

    created_rewards = 0
    for r in DEFAULT_REWARDS:
        if not Reward.query.filter_by(title=r["title"]).first():
            db.session.add(Reward(**r))
            created_rewards += 1

    db.session.commit()
    click.echo(f"Seeded {created_badges} badge(s) and {created_rewards} reward(s).")

    from app.services.auto_assignment_service import seed_default_templates
    seed_default_templates(parent_id=None)
    click.echo("Seeded default chore templates.")


@click.command("create-admin")
@click.option("--email", prompt=True)
@click.option("--username", prompt=True)
@click.option("--password", prompt=True, hide_input=True, confirmation_prompt=True)
@click.option("--full-name", "full_name", default="Administrator")
@with_appcontext
def create_admin_command(email, username, password, full_name):
    """Create an administrator account."""
    if User.query.filter((User.email == email) | (User.username == username)).first():
        click.echo("A user with that email or username already exists.")
        return
    admin = User(full_name=full_name, username=username, email=email.lower(), role=Role.ADMIN)
    admin.set_password(password)
    db.session.add(admin)
    db.session.commit()
    click.echo(f"Admin '{username}' created.")
