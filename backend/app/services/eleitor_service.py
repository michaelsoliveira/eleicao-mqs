import uuid

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.eleicao import Eleicao, EleicaoStatus
from app.models.eleitor import Eleitor
from app.schemas.voto import EleitorStatusResponse


def obter_status(db: Session, eleitor_id: uuid.UUID, eleicao_id: uuid.UUID) -> EleitorStatusResponse:
    eleitor = db.get(Eleitor, eleitor_id)
    if not eleitor:
        raise NotFoundError("Eleitor não encontrado")

    eleicao = db.get(Eleicao, eleicao_id)
    eleicao_aberta = bool(eleicao) and eleicao.status == EleicaoStatus.ABERTA.value

    return EleitorStatusResponse(
        ja_votou=eleitor.ja_votou,
        comprovante_hash=eleitor.comprovante_hash,
        pode_votar=eleicao_aberta and not eleitor.ja_votou,
    )
