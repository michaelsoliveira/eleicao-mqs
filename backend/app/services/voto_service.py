import hashlib
import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import ConflictError, NotFoundError, ValidationDomainError
from app.models.chapa import Chapa
from app.models.eleicao import Eleicao, EleicaoStatus
from app.models.eleitor import Eleitor
from app.models.voto import Voto
from app.schemas.voto import VotoCreate, VotoResponse


def _comprovante_hash(eleitor_id: uuid.UUID, eleicao_id: uuid.UUID, timestamp: datetime) -> str:
    base = f"{eleitor_id}{eleicao_id}{timestamp.isoformat()}{settings.SECRET_KEY}"
    return hashlib.sha256(base.encode()).hexdigest()


def registrar_voto(db: Session, eleitor_id: uuid.UUID, payload: VotoCreate) -> VotoResponse:
    eleitor = db.execute(
        select(Eleitor).where(Eleitor.id == eleitor_id).with_for_update()
    ).scalar_one_or_none()
    if not eleitor:
        raise NotFoundError("Eleitor não encontrado")

    if eleitor.ja_votou:
        raise ConflictError("Eleitor já votou nesta eleição")

    eleicao = db.get(Eleicao, payload.eleicao_id)
    if not eleicao or eleicao.status != EleicaoStatus.ABERTA.value:
        raise ValidationDomainError("Eleição não está aberta para votação")

    chapa = db.get(Chapa, payload.chapa_id)
    if not chapa:
        raise NotFoundError("Chapa não encontrada")
    if not chapa.ativa:
        raise ValidationDomainError("Chapa não está ativa")

    agora = datetime.now(timezone.utc)
    voto = Voto(id=uuid.uuid4(), eleicao_id=payload.eleicao_id, chapa_id=payload.chapa_id, modo=payload.modo.value)
    db.add(voto)

    comprovante = _comprovante_hash(eleitor.id, payload.eleicao_id, agora)
    eleitor.ja_votou = True
    eleitor.comprovante_hash = comprovante
    chapa.votos_count += 1

    db.commit()

    return VotoResponse(comprovante_hash=comprovante, votado_em=agora)
