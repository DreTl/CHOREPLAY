"""add user settings

Revision ID: a1b2c3d4e5f6
Revises: 6c83ac07cd72
Create Date: 2026-06-15 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = 'a1b2c3d4e5f6'
down_revision = '6c83ac07cd72'
branch_labels = None
depends_on = None


def upgrade():
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    if 'user_settings' not in inspector.get_table_names():
        op.create_table(
            'user_settings',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('user_id', sa.Integer(), nullable=False),
            sa.Column('email_notifications', sa.Boolean(), nullable=False, server_default='1'),
            sa.Column('push_notifications', sa.Boolean(), nullable=False, server_default='1'),
            sa.Column('weekly_summary', sa.Boolean(), nullable=False, server_default='0'),
            sa.Column('reward_alerts', sa.Boolean(), nullable=False, server_default='1'),
            sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
            sa.PrimaryKeyConstraint('id'),
        )
        op.create_index('ix_user_settings_user_id', 'user_settings', ['user_id'], unique=True)


def downgrade():
    op.drop_index('ix_user_settings_user_id', table_name='user_settings')
    op.drop_table('user_settings')
