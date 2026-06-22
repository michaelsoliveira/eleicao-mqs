import uuid
from enum import Enum

from sqlalchemy import DateTime, ForeignKey, String, UUID
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.models.base import Base


class ModoVoto(str, Enum):
    NUMERO = "NUMERO"
    NOME = "NOME"
    TERMINAL = "TERMINAL"


class Voto(Base):
    __tablename__ = "voto"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    eleicao_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("eleicao.id"), nullable=False, index=True)
    chapa_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("chapa.id"), nullable=False, index=True)
    modo: Mapped[str] = mapped_column(String(10), nullable=False)
    criado_em: Mapped["object"] = mapped_column(DateTime(timezone=True), server_default=func.now())
