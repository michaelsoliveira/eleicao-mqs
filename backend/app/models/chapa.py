import uuid

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, UniqueConstraint, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base


class Chapa(Base):
    __tablename__ = "chapa"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    eleicao_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("eleicao.id"), nullable=False, index=True)
    numero: Mapped[int] = mapped_column(Integer, nullable=False)
    nome: Mapped[str] = mapped_column(String(120), nullable=False)
    slogan: Mapped[str | None] = mapped_column(String(200), nullable=True)
    cor_destaque: Mapped[str | None] = mapped_column(String(7), nullable=True)
    foto_url: Mapped[str | None] = mapped_column(String, nullable=True)
    ativa: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    votos_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped["object"] = mapped_column(DateTime(timezone=True), server_default=func.now())

    candidatos = relationship("Candidato", back_populates="chapa", lazy="selectin", order_by="Candidato.ordem", cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint("eleicao_id", "numero", name="uq_chapa_eleicao_numero"),
    )
