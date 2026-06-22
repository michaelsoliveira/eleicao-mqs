import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_papel
from app.models.usuario import Papel
from app.schemas.eleicao import EleicaoCreate, EleicaoResponse, EleicaoUpdate
from app.schemas.terminal import TerminalAbrirResponse
from app.services import eleicao_service, terminal_service

router = APIRouter(prefix="/eleicoes", tags=["eleicoes"])


@router.get("", response_model=list[EleicaoResponse])
def listar_eleicoes(
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN, Papel.MESA)),
) -> list[EleicaoResponse]:
    eleicoes = eleicao_service.listar_eleicoes(db)
    return [EleicaoResponse.model_validate(e) for e in eleicoes]


@router.post("", response_model=EleicaoResponse, status_code=201)
def criar_eleicao(
    payload: EleicaoCreate,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> EleicaoResponse:
    eleicao = eleicao_service.criar_eleicao(db, payload)
    return EleicaoResponse.model_validate(eleicao)


@router.put("/{eleicao_id}", response_model=EleicaoResponse)
def atualizar_eleicao(
    eleicao_id: uuid.UUID,
    payload: EleicaoUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> EleicaoResponse:
    eleicao = eleicao_service.atualizar_eleicao(db, eleicao_id, payload)
    return EleicaoResponse.model_validate(eleicao)


@router.patch("/{eleicao_id}/abrir", response_model=EleicaoResponse)
def abrir_eleicao(
    eleicao_id: uuid.UUID,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> EleicaoResponse:
    eleicao = eleicao_service.abrir_eleicao(db, eleicao_id)
    return EleicaoResponse.model_validate(eleicao)


@router.patch("/{eleicao_id}/fechar", response_model=EleicaoResponse)
def fechar_eleicao(
    eleicao_id: uuid.UUID,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> EleicaoResponse:
    eleicao = eleicao_service.fechar_eleicao(db, eleicao_id)
    return EleicaoResponse.model_validate(eleicao)


@router.post("/{eleicao_id}/terminal/abrir", response_model=TerminalAbrirResponse, status_code=201)
def abrir_terminal(
    eleicao_id: uuid.UUID,
    db: Session = Depends(get_db),
    token=Depends(require_papel(Papel.ADMIN, Papel.MESA)),
) -> TerminalAbrirResponse:
    access_token = terminal_service.abrir_terminal(db, eleicao_id, token)
    return TerminalAbrirResponse(access_token=access_token, eleicao_id=eleicao_id)
