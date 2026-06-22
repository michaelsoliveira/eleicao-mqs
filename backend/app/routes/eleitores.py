import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_papel
from app.models.usuario import Papel
from app.schemas.voto import EleitorStatusResponse
from app.services import eleitor_service

router = APIRouter(prefix="/eleitores", tags=["eleitores"])


@router.get("/me", response_model=EleitorStatusResponse)
def status_eleitor(
    eleicao_id: uuid.UUID = Query(...),
    db: Session = Depends(get_db),
    token=Depends(require_papel(Papel.ELEITOR)),
) -> EleitorStatusResponse:
    return eleitor_service.obter_status(db, uuid.UUID(token.sub), eleicao_id)
