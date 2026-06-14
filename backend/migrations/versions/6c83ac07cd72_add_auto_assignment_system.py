"""add auto assignment system

Revision ID: 6c83ac07cd72
Revises: 3044fda2d066
Create Date: 2026-06-12 01:07:47.332744

"""
from alembic import op
import sqlalchemy as sa


revision = '6c83ac07cd72'
down_revision = '3044fda2d066'
branch_labels = None
depends_on = None


def _has_column(inspector, table, column):
    return column in {c['name'] for c in inspector.get_columns(table)}


def upgrade():
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    tables = set(inspector.get_table_names())

    if 'auto_assignment_settings' not in tables:
        op.create_table(
            'auto_assignment_settings',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('parent_id', sa.Integer(), nullable=False),
            sa.Column('enabled', sa.Boolean(), nullable=False),
            sa.Column('assignment_mode', sa.String(length=20), nullable=False),
            sa.Column('assignment_frequency', sa.String(length=20), nullable=False),
            sa.Column('max_tasks_per_day', sa.Integer(), nullable=False),
            sa.Column('allow_repeated_tasks', sa.Boolean(), nullable=False),
            sa.Column('fairness_mode', sa.String(length=20), nullable=False),
            sa.Column('require_approval', sa.Boolean(), nullable=False),
            sa.Column('last_run_at', sa.DateTime(), nullable=True),
            sa.Column('next_run_at', sa.DateTime(), nullable=True),
            sa.Column('rotation_index', sa.Integer(), nullable=False),
            sa.Column('updated_at', sa.DateTime(), nullable=True),
            sa.ForeignKeyConstraint(['parent_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id'),
        )
        op.create_index('ix_auto_assignment_settings_parent_id', 'auto_assignment_settings', ['parent_id'], unique=True)

    if 'chore_templates' not in tables:
        op.create_table(
            'chore_templates',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('parent_id', sa.Integer(), nullable=True),
            sa.Column('title', sa.String(length=150), nullable=False),
            sa.Column('description', sa.Text(), nullable=True),
            sa.Column('category', sa.String(length=50), nullable=False),
            sa.Column('difficulty', sa.String(length=20), nullable=False),
            sa.Column('points', sa.Integer(), nullable=False),
            sa.Column('estimated_duration', sa.Integer(), nullable=False),
            sa.Column('minimum_age', sa.Integer(), nullable=True),
            sa.Column('maximum_age', sa.Integer(), nullable=True),
            sa.Column('frequency', sa.String(length=20), nullable=False),
            sa.Column('is_active', sa.Boolean(), nullable=False),
            sa.Column('created_at', sa.DateTime(), nullable=True),
            sa.ForeignKeyConstraint(['parent_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id'),
        )
        op.create_index('ix_chore_templates_parent_id', 'chore_templates', ['parent_id'], unique=False)

    if 'student_preferences' not in tables:
        op.create_table(
            'student_preferences',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('student_id', sa.Integer(), nullable=False),
            sa.Column('favorite_categories', sa.Text(), nullable=True),
            sa.Column('unavailable_days', sa.Text(), nullable=True),
            sa.Column('max_daily_tasks', sa.Integer(), nullable=False),
            sa.Column('skill_level', sa.String(length=20), nullable=False),
            sa.ForeignKeyConstraint(['student_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id'),
        )
        op.create_index('ix_student_preferences_student_id', 'student_preferences', ['student_id'], unique=True)

    if 'assignment_history' not in tables:
        op.create_table(
            'assignment_history',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('parent_id', sa.Integer(), nullable=False),
            sa.Column('student_id', sa.Integer(), nullable=False),
            sa.Column('template_id', sa.Integer(), nullable=True),
            sa.Column('chore_id', sa.Integer(), nullable=True),
            sa.Column('assignment_score', sa.Float(), nullable=True),
            sa.Column('assignment_mode', sa.String(length=20), nullable=False),
            sa.Column('category', sa.String(length=50), nullable=True),
            sa.Column('assigned_at', sa.DateTime(), nullable=True),
            sa.ForeignKeyConstraint(['chore_id'], ['chores.id'], ondelete='SET NULL'),
            sa.ForeignKeyConstraint(['parent_id'], ['users.id'], ondelete='CASCADE'),
            sa.ForeignKeyConstraint(['student_id'], ['users.id'], ondelete='CASCADE'),
            sa.ForeignKeyConstraint(['template_id'], ['chore_templates.id'], ondelete='SET NULL'),
            sa.PrimaryKeyConstraint('id'),
        )
        op.create_index('ix_assignment_history_assigned_at', 'assignment_history', ['assigned_at'], unique=False)
        op.create_index('ix_assignment_history_parent_id', 'assignment_history', ['parent_id'], unique=False)
        op.create_index('ix_assignment_history_student_id', 'assignment_history', ['student_id'], unique=False)

    if 'chores' in tables:
        with op.batch_alter_table('chores', schema=None) as batch_op:
            if not _has_column(inspector, 'chores', 'category'):
                batch_op.add_column(sa.Column('category', sa.String(length=50), nullable=True))
            if not _has_column(inspector, 'chores', 'estimated_duration'):
                batch_op.add_column(sa.Column('estimated_duration', sa.Integer(), nullable=True))
            if not _has_column(inspector, 'chores', 'assignment_source'):
                batch_op.add_column(sa.Column('assignment_source', sa.String(length=20), nullable=False, server_default='manual'))
                batch_op.create_index(batch_op.f('ix_chores_assignment_source'), ['assignment_source'], unique=False)
            if not _has_column(inspector, 'chores', 'template_id'):
                batch_op.add_column(sa.Column('template_id', sa.Integer(), nullable=True))
                batch_op.create_foreign_key('fk_chores_template_id', 'chore_templates', ['template_id'], ['id'], ondelete='SET NULL')

    if 'student_profiles' in tables:
        with op.batch_alter_table('student_profiles', schema=None) as batch_op:
            if not _has_column(inspector, 'student_profiles', 'gender'):
                batch_op.add_column(sa.Column('gender', sa.String(length=20), nullable=True))
            if not _has_column(inspector, 'student_profiles', 'current_streak'):
                batch_op.add_column(sa.Column('current_streak', sa.Integer(), nullable=False, server_default='0'))
            if not _has_column(inspector, 'student_profiles', 'longest_streak'):
                batch_op.add_column(sa.Column('longest_streak', sa.Integer(), nullable=False, server_default='0'))
            if not _has_column(inspector, 'student_profiles', 'last_verified_date'):
                batch_op.add_column(sa.Column('last_verified_date', sa.Date(), nullable=True))


def downgrade():
    with op.batch_alter_table('student_profiles', schema=None) as batch_op:
        batch_op.drop_column('last_verified_date')
        batch_op.drop_column('longest_streak')
        batch_op.drop_column('current_streak')
        batch_op.drop_column('gender')

    with op.batch_alter_table('chores', schema=None) as batch_op:
        batch_op.drop_constraint('fk_chores_template_id', type_='foreignkey')
        batch_op.drop_index(batch_op.f('ix_chores_assignment_source'))
        batch_op.drop_column('template_id')
        batch_op.drop_column('assignment_source')
        batch_op.drop_column('estimated_duration')
        batch_op.drop_column('category')

    op.drop_index('ix_assignment_history_student_id', table_name='assignment_history')
    op.drop_index('ix_assignment_history_parent_id', table_name='assignment_history')
    op.drop_index('ix_assignment_history_assigned_at', table_name='assignment_history')
    op.drop_table('assignment_history')
    op.drop_index('ix_student_preferences_student_id', table_name='student_preferences')
    op.drop_table('student_preferences')
    op.drop_index('ix_chore_templates_parent_id', table_name='chore_templates')
    op.drop_table('chore_templates')
    op.drop_index('ix_auto_assignment_settings_parent_id', table_name='auto_assignment_settings')
    op.drop_table('auto_assignment_settings')
