import os
import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import ConflictError, NotFoundError, ValidationDomainError
from app.models.candidato import Candidato
from app.models.chapa import Chapa
from app.schemas.chapa import ChapaCreate, ChapaUpdate

MAX_CHAPAS_POR_ELEICAO = 30

EXTENSOES_FOTO_PERMITIDAS = {".png", ".jpg", ".jpeg", ".webp"}
CONTENT_TYPES_FOTO_PERMITIDOS = {"image/png", "image/jpeg", "image/jpg", "image/webp"}
FOTOS_SUBDIR = "chapas"


def listar_chapas(db: Session, eleicao_id: uuid.UUID, somente_ativas: bool) -> list[Chapa]:
    stmt = select(Chapa).where(Chapa.eleicao_id == eleicao_id).order_by(Chapa.numero)
    if somente_ativas:
        stmt = stmt.where(Chapa.ativa.is_(True))
    return list(db.execute(stmt).scalars().all())


def _verificar_numero_duplicado(db: Session, eleicao_id: uuid.UUID, numero: int, excluir_id: uuid.UUID | None = None) -> None:
    stmt = select(Chapa).where(Chapa.eleicao_id == eleicao_id, Chapa.numero == numero)
    if excluir_id:
        stmt = stmt.where(Chapa.id != excluir_id)
    if db.execute(stmt).scalar_one_or_none():
        raise ConflictError("Já existe uma chapa com este número nesta eleição")


def _verificar_nome_duplicado(db: Session, eleicao_id: uuid.UUID, nome: str, excluir_id: uuid.UUID | None = None) -> None:
    stmt = select(Chapa).where(Chapa.eleicao_id == eleicao_id, func.lower(Chapa.nome) == nome.lower())
    if excluir_id:
        stmt = stmt.where(Chapa.id != excluir_id)
    if db.execute(stmt).scalar_one_or_none():
        raise ConflictError("Já existe uma chapa com este nome nesta eleição")


def criar_chapa(db: Session, payload: ChapaCreate) -> Chapa:
    total = db.execute(
        select(func.count()).select_from(Chapa).where(Chapa.eleicao_id == payload.eleicao_id)
    ).scalar_one()
    if total >= MAX_CHAPAS_POR_ELEICAO:
        raise ConflictError(f"Limite de {MAX_CHAPAS_POR_ELEICAO} chapas por eleição atingido")

    _verificar_numero_duplicado(db, payload.eleicao_id, payload.numero)
    _verificar_nome_duplicado(db, payload.eleicao_id, payload.nome)

    chapa = Chapa(
        id=uuid.uuid4(),
        eleicao_id=payload.eleicao_id,
        numero=payload.numero,
        nome=payload.nome,
        slogan=payload.slogan,
        cor_destaque=payload.cor_destaque,
    )
    for candidato in payload.candidatos:
        chapa.candidatos.append(
            Candidato(id=uuid.uuid4(), nome=candidato.nome, cargo=candidato.cargo.value, ordem=candidato.ordem)
        )

    db.add(chapa)
    db.commit()
    db.refresh(chapa)
    return chapa


def _buscar_chapa(db: Session, chapa_id: uuid.UUID) -> Chapa:
    chapa = db.get(Chapa, chapa_id)
    if not chapa:
        raise NotFoundError("Chapa não encontrada")
    return chapa


def atualizar_chapa(db: Session, chapa_id: uuid.UUID, payload: ChapaUpdate) -> Chapa:
    chapa = _buscar_chapa(db, chapa_id)

    if payload.numero is not None and payload.numero != chapa.numero:
        if chapa.votos_count > 0:
            raise ConflictError("Chapa já possui votos registrados: número não pode ser alterado")
        _verificar_numero_duplicado(db, chapa.eleicao_id, payload.numero, excluir_id=chapa.id)
        chapa.numero = payload.numero

    if payload.nome is not None and payload.nome != chapa.nome:
        _verificar_nome_duplicado(db, chapa.eleicao_id, payload.nome, excluir_id=chapa.id)
        chapa.nome = payload.nome

    if payload.slogan is not None:
        chapa.slogan = payload.slogan
    if payload.cor_destaque is not None:
        chapa.cor_destaque = payload.cor_destaque

    db.commit()
    db.refresh(chapa)
    return chapa


def desativar_chapa(db: Session, chapa_id: uuid.UUID) -> Chapa:
    chapa = _buscar_chapa(db, chapa_id)
    chapa.ativa = False
    db.commit()
    db.refresh(chapa)
    return chapa


def _caminho_absoluto_de_foto_url(foto_url: str | None) -> str | None:
    if not foto_url:
        return None
    prefix = f"{settings.STATIC_URL_PATH}/{FOTOS_SUBDIR}/"
    if not foto_url.startswith(prefix):
        return None
    nome_arquivo = foto_url.removeprefix(prefix)
    if not nome_arquivo or "/" in nome_arquivo or ".." in nome_arquivo:
        return None
    return os.path.join(settings.STATIC_DIR, FOTOS_SUBDIR, nome_arquivo)


def _remover_foto_anterior(foto_url: str | None) -> None:
    caminho = _caminho_absoluto_de_foto_url(foto_url)
    if caminho and os.path.isfile(caminho):
        os.remove(caminho)


def salvar_foto_chapa(
    db: Session,
    chapa_id: uuid.UUID,
    conteudo: bytes,
    nome_arquivo: str,
    content_type: str | None,
) -> Chapa:
    chapa = _buscar_chapa(db, chapa_id)

    if not conteudo:
        raise ValidationDomainError("Arquivo de imagem vazio")

    if len(conteudo) > settings.foto_max_bytes:
        raise ValidationDomainError(f"Imagem muito grande. Máximo: {settings.FOTO_MAX_MB} MB")

    extensao = os.path.splitext(nome_arquivo)[1].lower()
    if extensao not in EXTENSOES_FOTO_PERMITIDAS:
        raise ValidationDomainError("Formato de imagem inválido. Use PNG, JPG/JPEG ou WEBP")

    if content_type and content_type not in CONTENT_TYPES_FOTO_PERMITIDOS:
        raise ValidationDomainError("Formato de imagem inválido. Use PNG, JPG/JPEG ou WEBP")

    destino_dir = os.path.join(settings.STATIC_DIR, FOTOS_SUBDIR)
    os.makedirs(destino_dir, exist_ok=True)

    _remover_foto_anterior(chapa.foto_url)

    nome_arquivo_salvo = f"{chapa.id}{extensao}"
    caminho_absoluto = os.path.join(destino_dir, nome_arquivo_salvo)
    with open(caminho_absoluto, "wb") as arquivo:
        arquivo.write(conteudo)

    chapa.foto_url = f"{settings.STATIC_URL_PATH}/{FOTOS_SUBDIR}/{nome_arquivo_salvo}"
    db.commit()
    db.refresh(chapa)
    return chapa
