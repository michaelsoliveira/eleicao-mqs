"""initial — usuario, eleicao, eleitor

Revision ID: 0001
Revises:
Create Date: 2026-06-20

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "usuario",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("nome", sa.String(120), nullable=False),
        sa.Column("email", sa.String(120), nullable=False),
        sa.Column("senha_hash", sa.String(255), nullable=False),
        sa.Column("papel", sa.String(10), nullable=False),
        sa.Column("ativo", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("email", name="uq_usuario_email"),
    )

    op.create_table(
        "eleicao",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("ano", sa.Integer(), nullable=False),
        sa.Column("nome", sa.String(120), nullable=False),
        sa.Column("status", sa.String(10), nullable=False, server_default="rascunho"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "eleitor",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("eleicao_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("eleicao.id"), nullable=False),
        sa.Column("nome", sa.String(120), nullable=False),
        sa.Column("cpf_hash", sa.String(64), nullable=False),
        sa.Column("nascimento", sa.String(8), nullable=False),
        sa.Column("turma", sa.String(20), nullable=True),
        sa.Column("matricula", sa.String(20), nullable=True),
        sa.Column("ja_votou", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("comprovante_hash", sa.String(64), nullable=True),
        sa.Column("ativo", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint("eleicao_id", "cpf_hash", name="uq_eleitor_eleicao_cpf"),
    )
    op.create_index("ix_eleitor_eleicao_id", "eleitor", ["eleicao_id"])
    op.create_index("ix_eleitor_cpf_hash", "eleitor", ["cpf_hash"])
    op.create_index("ix_usuario_email", "usuario", ["email"])


def downgrade() -> None:
    op.drop_index("ix_eleitor_cpf_hash", table_name="eleitor")
    op.drop_index("ix_eleitor_eleicao_id", table_name="eleitor")
    op.drop_table("eleitor")
    op.drop_table("eleicao")
    op.drop_index("ix_usuario_email", table_name="usuario")
    op.drop_table("usuario")
