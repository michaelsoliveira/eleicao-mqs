import uuid

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_papel
from app.models.usuario import Papel
from app.schemas.common import ImportResultado
from app.schemas.eleitor import EleitorResponse
from app.services import eleitor_gestao_service, eleitor_import_service

router = APIRouter(prefix="/admin/eleitores", tags=["admin-eleitores"])


@router.post("/import/{eleicao_id}", response_model=ImportResultado, status_code=201)
async def importar_eleitores(
    eleicao_id: uuid.UUID,
    arquivo: UploadFile = File(...),
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> ImportResultado:
    conteudo = await arquivo.read()
    resultado = eleitor_import_service.importar_csv(db, eleicao_id, conteudo)
    return ImportResultado(**resultado)


@router.get("", response_model=list[EleitorResponse])
def listar_eleitores(
    eleicao_id: uuid.UUID,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> list[EleitorResponse]:
    eleitores = eleitor_gestao_service.listar_eleitores(db, eleicao_id)
    return [EleitorResponse.model_validate(e) for e in eleitores]


@router.patch("/{eleitor_id}/desativar", response_model=EleitorResponse)
def desativar_eleitor(
    eleitor_id: uuid.UUID,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> EleitorResponse:
    eleitor = eleitor_gestao_service.desativar_eleitor(db, eleitor_id)
    return EleitorResponse.model_validate(eleitor)
