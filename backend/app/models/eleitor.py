import uuid

from sqlalchemy import Boolean, DateTime, ForeignKey, String, UniqueConstraint, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base


class Eleitor(Base):
    __tablename__ = "eleitor"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    eleicao_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("eleicao.id"), nullable=False, index=True
    )
    nome: Mapped[str] = mapped_column(String(120), nullable=False)
    cpf_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    nascimento: Mapped[str] = mapped_column(String(8), nullable=False)
    turma: Mapped[str | None] = mapped_column(String(20), nullable=True)
    matricula: Mapped[str | None] = mapped_column(String(20), nullable=True)
    ja_votou: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    comprovante_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    ativo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped["object"] = mapped_column(DateTime(timezone=True), server_default=func.now())

    eleicao = relationship("Eleicao", lazy="selectin")

    __table_args__ = (UniqueConstraint("eleicao_id", "cpf_hash", name="uq_eleitor_eleicao_cpf"),)
