import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_papel
from app.models.usuario import Papel
from app.schemas.voto import ApuracaoResponse
from app.services import apuracao_service

router = APIRouter(prefix="/apuracao", tags=["apuracao"])


@router.get("/{eleicao_id}", response_model=ApuracaoResponse)
def obter_apuracao(
    eleicao_id: uuid.UUID,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.MESA, Papel.ADMIN)),
) -> ApuracaoResponse:
    return apuracao_service.apurar(db, eleicao_id)
