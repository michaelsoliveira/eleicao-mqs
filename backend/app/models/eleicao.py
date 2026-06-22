import uuid
from enum import Enum

from sqlalchemy import Boolean, DateTime, Integer, String, UUID
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.models.base import Base


class EleicaoStatus(str, Enum):
    RASCUNHO = "rascunho"
    ABERTA = "aberta"
    FECHADA = "fechada"


class Eleicao(Base):
    __tablename__ = "eleicao"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ano: Mapped[int] = mapped_column(Integer, nullable=False)
    nome: Mapped[str] = mapped_column(String(120), nullable=False)
    status: Mapped[str] = mapped_column(String(10), nullable=False, default=EleicaoStatus.RASCUNHO.value)
    modo_terminal_habilitado: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default="false")
    created_at: Mapped["object"] = mapped_column(DateTime(timezone=True), server_default=func.now())
