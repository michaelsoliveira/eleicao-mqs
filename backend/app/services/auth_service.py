from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import (
    cpf_hash,
    criar_access_token,
    criar_refresh_token,
    login_rate_limiter,
    verificar_senha,
)
from app.models.eleicao import Eleicao, EleicaoStatus
from app.models.eleitor import Eleitor
from app.models.usuario import Papel, Usuario

MSG_CREDENCIAIS_INVALIDAS = "CPF ou data de nascimento inválidos"
MSG_BLOQUEADO = "Muitas tentativas. Tente novamente mais tarde."
MSG_STAFF_INVALIDO = "E-mail ou senha inválidos"


def login_eleitor(db: Session, cpf: str, nascimento: str) -> dict:
    if login_rate_limiter.bloqueado(cpf):
        raise UnauthorizedError(MSG_BLOQUEADO)

    hash_cpf = cpf_hash(cpf)

    eleicao = db.execute(
        select(Eleicao).where(Eleicao.status.in_([EleicaoStatus.ABERTA.value, EleicaoStatus.RASCUNHO.value]))
    ).scalars().first()

    eleitor = None
    if eleicao:
        eleitor = db.execute(
            select(Eleitor).where(
                Eleitor.eleicao_id == eleicao.id,
                Eleitor.cpf_hash == hash_cpf,
                Eleitor.ativo.is_(True),
            )
        ).scalar_one_or_none()

    if not eleitor or eleitor.nascimento != nascimento:
        login_rate_limiter.registrar_falha(cpf)
        raise UnauthorizedError(MSG_CREDENCIAIS_INVALIDAS)

    login_rate_limiter.limpar(cpf)

    if eleitor.ja_votou:
        raise ConflictError("Eleitor já votou nesta eleição")

    access_token = criar_access_token(subject=str(eleitor.id), papel=Papel.ELEITOR.value, extra={"eleicao_id": str(eleicao.id)})
    return {
        "access_token": access_token,
        "refresh_token": None,
        "papel": Papel.ELEITOR.value,
        "redirect": "/urna",
    }


def login_staff(db: Session, email: str, senha: str) -> dict:
    if login_rate_limiter.bloqueado(email):
        raise UnauthorizedError(MSG_BLOQUEADO)

    usuario = db.execute(
        select(Usuario).where(Usuario.email == email, Usuario.ativo.is_(True))
    ).scalar_one_or_none()

    if not usuario or not verificar_senha(senha, usuario.senha_hash):
        login_rate_limiter.registrar_falha(email)
        raise UnauthorizedError(MSG_STAFF_INVALIDO)

    login_rate_limiter.limpar(email)

    access_token = criar_access_token(subject=str(usuario.id), papel=usuario.papel)
    refresh_token = criar_refresh_token(subject=str(usuario.id), papel=usuario.papel)
    redirect = "/admin/eleicoes" if usuario.papel == Papel.ADMIN.value else "/mesa/chapas"
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "papel": usuario.papel,
        "redirect": redirect,
    }
