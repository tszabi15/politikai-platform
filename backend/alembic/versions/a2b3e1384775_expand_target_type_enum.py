"""expand target_type enum

Revision ID: a2b3e1384775
Revises: 5b16af034fbc
Create Date: 2026-04-01 14:16:56.405509

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a2b3e1384775'
down_revision: Union[str, Sequence[str], None] = '5b16af034fbc'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Use autocommit block for ALTER TYPE ADD VALUE in PostgreSQL
    with op.get_context().autocommit_block():
        op.execute("ALTER TYPE target_type ADD VALUE IF NOT EXISTS 'POLITICIAN'")
        op.execute("ALTER TYPE target_type ADD VALUE IF NOT EXISTS 'PARTY'")


def downgrade() -> None:
    """Downgrade schema."""
    # PostgreSQL does not support removing values from an enum easily.
    pass
