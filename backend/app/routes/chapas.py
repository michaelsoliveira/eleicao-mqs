import uuid

from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_papel
from app.models.usuario import Papel
from app.schemas.chapa import ChapaCreate, ChapaResponse, ChapaUpdate
from app.services import chapa_service

router = APIRouter(prefix="/chapas", tags=["chapas"])


@router.get("", response_model=list[ChapaResponse])
def listar_chapas(
    eleicao_id: uuid.UUID = Query(...),
    db: Session = Depends(get_db),
    token=Depends(require_papel(Papel.ELEITOR, Papel.MESA, Papel.ADMIN)),
) -> list[ChapaResponse]:
    somente_ativas = token.papel == Papel.ELEITOR.value
    chapas = chapa_service.listar_chapas(db, eleicao_id, somente_ativas)
    return [ChapaResponse.model_validate(c) for c in chapas]


@router.post("", response_model=ChapaResponse, status_code=201)
def criar_chapa(
    payload: ChapaCreate,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.MESA, Papel.ADMIN)),
) -> ChapaResponse:
    chapa = chapa_service.criar_chapa(db, payload)
    return ChapaResponse.model_validate(chapa)


@router.put("/{chapa_id}", response_model=ChapaResponse)
def atualizar_chapa(
    chapa_id: uuid.UUID,
    payload: ChapaUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.MESA, Papel.ADMIN)),
) -> ChapaResponse:
    chapa = chapa_service.atualizar_chapa(db, chapa_id, payload)
    return ChapaResponse.model_validate(chapa)


@router.patch("/{chapa_id}/desativar", response_model=ChapaResponse)
def desativar_chapa(
    chapa_id: uuid.UUID,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.MESA, Papel.ADMIN)),
) -> ChapaResponse:
    chapa = chapa_service.desativar_chapa(db, chapa_id)
    return ChapaResponse.model_validate(chapa)


@router.post("/{chapa_id}/foto", response_model=ChapaResponse)
async def enviar_foto_chapa(
    chapa_id: uuid.UUID,
    arquivo: UploadFile = File(...),
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.MESA, Papel.ADMIN)),
) -> ChapaResponse:
    conteudo = await arquivo.read()
    chapa = chapa_service.salvar_foto_chapa(db, chapa_id, conteudo, arquivo.filename or "", arquivo.content_type)
    return ChapaResponse.model_validate(chapa)
