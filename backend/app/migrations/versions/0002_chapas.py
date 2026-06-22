"""chapa, candidato

Revision ID: 0002
Revises: 0001
Create Date: 2026-06-20

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0002"
down_revision: Union[str, None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "chapa",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("eleicao_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("eleicao.id"), nullable=False),
        sa.Column("numero", sa.Integer(), nullable=False),
        sa.Column("nome", sa.String(120), nullable=False),
        sa.Column("slogan", sa.String(200), nullable=True),
        sa.Column("cor_destaque", sa.String(7), nullable=True),
        sa.Column("foto_url", sa.String(), nullable=True),
        sa.Column("ativa", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("votos_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("eleicao_id", "numero", name="uq_chapa_eleicao_numero"),
    )
    op.create_index("ix_chapa_eleicao_id", "chapa", ["eleicao_id"])
    op.create_index(
        "uq_chapa_eleicao_nome_lower",
        "chapa",
        [sa.text("eleicao_id"), sa.text("lower(nome)")],
        unique=True,
    )

    op.create_table(
        "candidato",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("chapa_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("chapa.id", ondelete="CASCADE"), nullable=False),
        sa.Column("nome", sa.String(120), nullable=False),
        sa.Column("cargo", sa.String(20), nullable=False),
        sa.Column("ordem", sa.Integer(), nullable=False, server_default="0"),
    )
    op.create_index("ix_candidato_chapa_id", "candidato", ["chapa_id"])


def downgrade() -> None:
    op.drop_index("ix_candidato_chapa_id", table_name="candidato")
    op.drop_table("candidato")
    op.drop_index("uq_chapa_eleicao_nome_lower", table_name="chapa")
    op.drop_index("ix_chapa_eleicao_id", table_name="chapa")
    op.drop_table("chapa")
