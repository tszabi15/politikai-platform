"""add_cancelled_status_to_moderator_vote_enum

Revision ID: 3723f495208b
Revises: e45424c79e71
Create Date: 2026-04-02 21:24:18.327058

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '3723f495208b'
down_revision: Union[str, Sequence[str], None] = 'e45424c79e71'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Use op.execute for PostgreSQL Enum addition as it's not natively supported by autogenerate
    op.execute("ALTER TYPE moderator_vote_status ADD VALUE 'CANCELLED'")


def downgrade() -> None:
    """Downgrade schema."""
    pass
