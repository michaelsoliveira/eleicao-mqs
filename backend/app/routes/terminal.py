import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_papel
from app.models.usuario import Papel
from app.schemas.chapa import ChapaResponse
from app.schemas.terminal import VotoTerminalCreate, VotoTerminalResponse
from app.services import chapa_service, terminal_service

router = APIRouter(prefix="/terminal", tags=["terminal"])


@router.get("/chapas", response_model=list[ChapaResponse])
def listar_chapas_terminal(
    db: Session = Depends(get_db),
    token=Depends(require_papel(Papel.TERMINAL)),
) -> list[ChapaResponse]:
    eleicao_id = uuid.UUID(token.eleicao_id)
    chapas = chapa_service.listar_chapas(db, eleicao_id, somente_ativas=True)
    return [ChapaResponse.model_validate(c) for c in chapas]


@router.post("/votos", response_model=VotoTerminalResponse, status_code=201)
def registrar_voto_terminal(
    payload: VotoTerminalCreate,
    db: Session = Depends(get_db),
    token=Depends(require_papel(Papel.TERMINAL)),
) -> VotoTerminalResponse:
    eleicao_id = uuid.UUID(token.eleicao_id)
    terminal_service.registrar_voto_terminal(db, eleicao_id, payload.chapa_id)
    return VotoTerminalResponse(mensagem="Voto registrado com sucesso")
