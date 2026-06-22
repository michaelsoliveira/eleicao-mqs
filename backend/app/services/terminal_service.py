import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenError, NotFoundError, ValidationDomainError
from app.core.security import criar_token_terminal
from app.models.chapa import Chapa
from app.models.eleicao import Eleicao, EleicaoStatus
from app.models.usuario import Papel
from app.models.voto import ModoVoto, Voto


def _validar_sessao_terminal(db: Session, eleicao_id: uuid.UUID) -> Eleicao:
    eleicao = db.get(Eleicao, eleicao_id)
    if not eleicao:
        raise NotFoundError("Eleição não encontrada")
    if eleicao.status != EleicaoStatus.ABERTA.value:
        raise ValidationDomainError("Eleição não está aberta para votação")
    if not eleicao.modo_terminal_habilitado:
        raise ValidationDomainError("Modo terminal não está habilitado para esta eleição")
    return eleicao


def abrir_terminal(db: Session, eleicao_id: uuid.UUID, usuario) -> str:
    if usuario.papel not in {Papel.ADMIN.value, Papel.MESA.value}:
        raise ForbiddenError("Apenas ADMIN ou MESA podem abrir o terminal")

    _validar_sessao_terminal(db, eleicao_id)

    return criar_token_terminal(eleicao_id)


def registrar_voto_terminal(db: Session, eleicao_id: uuid.UUID, chapa_id: uuid.UUID) -> Voto:
    # Kill-switch: revalida a cada voto, pois o admin pode desligar o toggle
    # no meio da votação presencial.
    _validar_sessao_terminal(db, eleicao_id)

    chapa = db.execute(
        select(Chapa).where(Chapa.id == chapa_id).with_for_update()
    ).scalar_one_or_none()
    if not chapa:
        raise NotFoundError("Chapa não encontrada")
    if chapa.eleicao_id != eleicao_id:
        raise ValidationDomainError("Chapa não pertence a esta eleição")
    if not chapa.ativa:
        raise ValidationDomainError("Chapa não está ativa")

    voto = Voto(id=uuid.uuid4(), eleicao_id=eleicao_id, chapa_id=chapa_id, modo=ModoVoto.TERMINAL.value)
    db.add(voto)
    chapa.votos_count += 1

    db.commit()
    return voto
