import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_papel
from app.models.usuario import Papel
from app.schemas.voto import VotoCreate, VotoResponse
from app.services import voto_service

router = APIRouter(prefix="/votos", tags=["votos"])


@router.post("", response_model=VotoResponse, status_code=201)
def registrar_voto(
    payload: VotoCreate,
    db: Session = Depends(get_db),
    token=Depends(require_papel(Papel.ELEITOR)),
) -> VotoResponse:
    return voto_service.registrar_voto(db, uuid.UUID(token.sub), payload)
