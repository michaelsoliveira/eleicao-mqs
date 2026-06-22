import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError
from app.core.security import hash_senha
from app.models.usuario import Papel, Usuario
from app.schemas.usuario import UsuarioCreate

PAPEIS_STAFF = {Papel.ADMIN.value, Papel.MESA.value}


def listar_usuarios_staff(db: Session) -> list[Usuario]:
    return list(
        db.execute(
            select(Usuario).where(Usuario.papel.in_(PAPEIS_STAFF)).order_by(Usuario.nome)
        ).scalars().all()
    )


def criar_usuario_staff(db: Session, payload: UsuarioCreate) -> Usuario:
    existente = db.execute(select(Usuario).where(Usuario.email == payload.email)).scalar_one_or_none()
    if existente:
        raise ConflictError("Já existe um usuário com este e-mail")

    usuario = Usuario(
        id=uuid.uuid4(),
        nome=payload.nome.strip(),
        email=payload.email,
        senha_hash=hash_senha(payload.senha),
        papel=payload.papel.value,
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return usuario


def desativar_usuario_staff(db: Session, usuario_id: uuid.UUID, admin_id: uuid.UUID) -> Usuario:
    if usuario_id == admin_id:
        raise ForbiddenError("Você não pode desativar sua própria conta")

    usuario = db.get(Usuario, usuario_id)
    if not usuario or usuario.papel not in PAPEIS_STAFF:
        raise NotFoundError("Usuário não encontrado")

    usuario.ativo = False
    db.commit()
    db.refresh(usuario)
    return usuario
