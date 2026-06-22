import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import TokenPayload, get_current_token, require_papel
from app.models.usuario import Papel
from app.schemas.usuario import UsuarioCreate, UsuarioResponse
from app.services import usuario_service

router = APIRouter(prefix="/admin/usuarios", tags=["admin-usuarios"])


@router.get("", response_model=list[UsuarioResponse])
def listar_usuarios(
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> list[UsuarioResponse]:
    usuarios = usuario_service.listar_usuarios_staff(db)
    return [UsuarioResponse.model_validate(u) for u in usuarios]


@router.post("", response_model=UsuarioResponse, status_code=201)
def criar_usuario(
    payload: UsuarioCreate,
    db: Session = Depends(get_db),
    _=Depends(require_papel(Papel.ADMIN)),
) -> UsuarioResponse:
    usuario = usuario_service.criar_usuario_staff(db, payload)
    return UsuarioResponse.model_validate(usuario)


@router.patch("/{usuario_id}/desativar", response_model=UsuarioResponse)
def desativar_usuario(
    usuario_id: uuid.UUID,
    db: Session = Depends(get_db),
    token: TokenPayload = Depends(require_papel(Papel.ADMIN)),
) -> UsuarioResponse:
    admin_id = uuid.UUID(token.sub) if token.sub else uuid.UUID(int=0)
    usuario = usuario_service.desativar_usuario_staff(db, usuario_id, admin_id)
    return UsuarioResponse.model_validate(usuario)
