"""voto — sem eleitor_id (sigilo do voto)

Revision ID: 0003
Revises: 0002
Create Date: 2026-06-20

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "voto",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("eleicao_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("eleicao.id"), nullable=False),
        sa.Column("chapa_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("chapa.id"), nullable=False),
        sa.Column("modo", sa.String(10), nullable=False),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_voto_eleicao_id", "voto", ["eleicao_id"])
    op.create_index("ix_voto_chapa_id", "voto", ["chapa_id"])


def downgrade() -> None:
    op.drop_index("ix_voto_chapa_id", table_name="voto")
    op.drop_index("ix_voto_eleicao_id", table_name="voto")
    op.drop_table("voto")
