import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.eleitor import Eleitor


def listar_eleitores(db: Session, eleicao_id: uuid.UUID) -> list[Eleitor]:
    stmt = select(Eleitor).where(Eleitor.eleicao_id == eleicao_id).order_by(Eleitor.nome)
    return list(db.execute(stmt).scalars().all())


def desativar_eleitor(db: Session, eleitor_id: uuid.UUID) -> Eleitor:
    eleitor = db.get(Eleitor, eleitor_id)
    if not eleitor:
        raise NotFoundError("Eleitor não encontrado")
    eleitor.ativo = False
    db.commit()
    db.refresh(eleitor)
    return eleitor
