import uuid
from enum import Enum

from sqlalchemy import Boolean, DateTime, String, UUID
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.models.base import Base


class Papel(str, Enum):
    ADMIN = "ADMIN"
    MESA = "MESA"
    ELEITOR = "ELEITOR"
    TERMINAL = "TERMINAL"
    """TERMINAL não é papel de usuário persistido: é um claim de JWT de sessão
    emitido por `criar_token_terminal`, usado apenas para autorizar as rotas
    do Modo Terminal de votação (sem identificação individual do eleitor)."""


class Usuario(Base):
    __tablename__ = "usuario"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    nome: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    senha_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    papel: Mapped[str] = mapped_column(String(10), nullable=False)
    ativo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped["object"] = mapped_column(DateTime(timezone=True), server_default=func.now())
