import uuid
from enum import Enum

from sqlalchemy import ForeignKey, Integer, String, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Cargo(str, Enum):
    PRESIDENTE = "PRESIDENTE"
    VICE = "VICE"
    SECRETARIO = "SECRETARIO"
    TESOUREIRO = "TESOUREIRO"


class Candidato(Base):
    __tablename__ = "candidato"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    chapa_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("chapa.id", ondelete="CASCADE"), nullable=False, index=True
    )
    nome: Mapped[str] = mapped_column(String(120), nullable=False)
    cargo: Mapped[str] = mapped_column(String(20), nullable=False)
    ordem: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    chapa = relationship("Chapa", back_populates="candidatos")
