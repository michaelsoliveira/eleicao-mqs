import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import get_db
from app.core.security import criar_access_token, criar_token_terminal, hash_senha
from app.main import app
from app.models.base import Base
from app.models.candidato import Candidato
from app.models.chapa import Chapa
from app.models.eleicao import Eleicao, EleicaoStatus
from app.models.eleitor import Eleitor
from app.models.usuario import Papel, Usuario
from app.services.eleitor_import_service import importar_csv

CSV_TESTE = (
    "Silva,04576213268,15032008,3º A,2024001\n"
    "Santos,98765432100,22072008,3º B,2024002\n"
)


@pytest.fixture()
def db_session():
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def eleicao_aberta(db_session):
    eleicao = Eleicao(id=uuid.uuid4(), ano=2026, nome="Eleição Teste", status=EleicaoStatus.ABERTA.value)
    db_session.add(eleicao)
    db_session.commit()
    importar_csv(db_session, eleicao.id, CSV_TESTE.encode())
    return eleicao


@pytest.fixture()
def eleicao_terminal_habilitado(db_session):
    eleicao = Eleicao(
        id=uuid.uuid4(),
        ano=2026,
        nome="Eleição Terminal",
        status=EleicaoStatus.ABERTA.value,
        modo_terminal_habilitado=True,
    )
    db_session.add(eleicao)
    db_session.commit()
    return eleicao


@pytest.fixture()
def usuario_admin(db_session):
    usuario = Usuario(
        id=uuid.uuid4(),
        nome="Admin",
        email="admin@mqs.edu",
        senha_hash=hash_senha("admin123"),
        papel=Papel.ADMIN.value,
    )
    db_session.add(usuario)
    db_session.commit()
    return usuario


@pytest.fixture()
def usuario_mesa(db_session):
    usuario = Usuario(
        id=uuid.uuid4(),
        nome="Mesa",
        email="mesa@mqs.edu",
        senha_hash=hash_senha("mesa123"),
        papel=Papel.MESA.value,
    )
    db_session.add(usuario)
    db_session.commit()
    return usuario


@pytest.fixture()
def mesa_token(usuario_mesa):
    return criar_access_token(subject=str(usuario_mesa.id), papel=Papel.MESA.value)


@pytest.fixture()
def admin_token(usuario_admin):
    return criar_access_token(subject=str(usuario_admin.id), papel=Papel.ADMIN.value)


@pytest.fixture()
def eleitor_token(eleicao_aberta):
    return criar_access_token(subject="eleitor-teste", papel=Papel.ELEITOR.value, extra={"eleicao_id": str(eleicao_aberta.id)})


@pytest.fixture()
def chapa_ativa(db_session, eleicao_aberta):
    chapa = Chapa(id=uuid.uuid4(), eleicao_id=eleicao_aberta.id, numero=12, nome="Renovar", ativa=True)
    chapa.candidatos.append(Candidato(id=uuid.uuid4(), nome="Maria Silva", cargo="PRESIDENTE", ordem=1))
    db_session.add(chapa)
    db_session.commit()
    return chapa


@pytest.fixture()
def chapa_terminal(db_session, eleicao_terminal_habilitado):
    chapa = Chapa(id=uuid.uuid4(), eleicao_id=eleicao_terminal_habilitado.id, numero=21, nome="Avante", ativa=True)
    chapa.candidatos.append(Candidato(id=uuid.uuid4(), nome="Ana Souza", cargo="PRESIDENTE", ordem=1))
    db_session.add(chapa)
    db_session.commit()
    return chapa


@pytest.fixture()
def terminal_token(eleicao_terminal_habilitado):
    return criar_token_terminal(eleicao_terminal_habilitado.id)


@pytest.fixture()
def eleitor_logado(db_session, eleicao_aberta):
    eleitor = db_session.query(Eleitor).filter_by(eleicao_id=eleicao_aberta.id).first()
    token = criar_access_token(
        subject=str(eleitor.id), papel=Papel.ELEITOR.value, extra={"eleicao_id": str(eleicao_aberta.id)}
    )
    return eleitor, token
