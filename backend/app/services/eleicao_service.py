import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.chapa import Chapa
from app.models.eleicao import Eleicao, EleicaoStatus
from app.schemas.eleicao import EleicaoCreate, EleicaoUpdate


def _buscar_eleicao(db: Session, eleicao_id: uuid.UUID) -> Eleicao:
    eleicao = db.get(Eleicao, eleicao_id)
    if not eleicao:
        raise NotFoundError("Eleição não encontrada")
    return eleicao


def listar_eleicoes(db: Session) -> list[Eleicao]:
    return list(db.execute(select(Eleicao).order_by(Eleicao.ano.desc())).scalars().all())


def criar_eleicao(db: Session, payload: EleicaoCreate) -> Eleicao:
    eleicao = Eleicao(id=uuid.uuid4(), ano=payload.ano, nome=payload.nome, status=EleicaoStatus.RASCUNHO.value)
    db.add(eleicao)
    db.commit()
    db.refresh(eleicao)
    return eleicao


def atualizar_eleicao(db: Session, eleicao_id: uuid.UUID, payload: EleicaoUpdate) -> Eleicao:
    eleicao = _buscar_eleicao(db, eleicao_id)
    if eleicao.status == EleicaoStatus.FECHADA.value:
        raise ConflictError("Eleição fechada não pode ser editada")

    eleicao.ano = payload.ano
    eleicao.nome = payload.nome
    eleicao.modo_terminal_habilitado = payload.modo_terminal_habilitado
    db.commit()
    db.refresh(eleicao)
    return eleicao


def abrir_eleicao(db: Session, eleicao_id: uuid.UUID) -> Eleicao:
    eleicao = _buscar_eleicao(db, eleicao_id)
    if eleicao.status == EleicaoStatus.FECHADA.value:
        raise ConflictError("Eleição fechada não pode ser reaberta")

    chapas_ativas = db.execute(
        select(func.count()).select_from(Chapa).where(Chapa.eleicao_id == eleicao_id, Chapa.ativa.is_(True))
    ).scalar_one()
    if chapas_ativas < 1:
        raise ConflictError("É necessário ao menos 1 chapa ativa para abrir a eleição")

    outras_abertas = db.execute(
        select(Eleicao).where(Eleicao.id != eleicao_id, Eleicao.status == EleicaoStatus.ABERTA.value)
    ).scalars().all()
    for outra in outras_abertas:
        outra.status = EleicaoStatus.FECHADA.value

    eleicao.status = EleicaoStatus.ABERTA.value
    db.commit()
    db.refresh(eleicao)
    return eleicao


def fechar_eleicao(db: Session, eleicao_id: uuid.UUID) -> Eleicao:
    eleicao = _buscar_eleicao(db, eleicao_id)
    eleicao.status = EleicaoStatus.FECHADA.value
    db.commit()
    db.refresh(eleicao)
    return eleicao
