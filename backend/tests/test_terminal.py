import uuid

from app.models.voto import Voto


def _headers(token):
    return {"Authorization": f"Bearer {token}"}


# --- abrir terminal -----------------------------------------------------


def test_abrir_terminal_sucesso(client, eleicao_terminal_habilitado, mesa_token):
    resp = client.post(
        f"/api/v1/eleicoes/{eleicao_terminal_habilitado.id}/terminal/abrir",
        headers=_headers(mesa_token),
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["access_token"]
    assert data["eleicao_id"] == str(eleicao_terminal_habilitado.id)


def test_abrir_terminal_toggle_desligado(client, eleicao_aberta, mesa_token):
    resp = client.post(
        f"/api/v1/eleicoes/{eleicao_aberta.id}/terminal/abrir",
        headers=_headers(mesa_token),
    )
    assert resp.status_code == 400


def test_abrir_terminal_eleicao_nao_aberta(client, db_session, eleicao_terminal_habilitado, mesa_token):
    from app.models.eleicao import EleicaoStatus

    eleicao_terminal_habilitado.status = EleicaoStatus.RASCUNHO.value
    db_session.commit()

    resp = client.post(
        f"/api/v1/eleicoes/{eleicao_terminal_habilitado.id}/terminal/abrir",
        headers=_headers(mesa_token),
    )
    assert resp.status_code == 400


def test_abrir_terminal_eleicao_fechada(client, db_session, eleicao_terminal_habilitado, mesa_token):
    from app.models.eleicao import EleicaoStatus

    eleicao_terminal_habilitado.status = EleicaoStatus.FECHADA.value
    db_session.commit()

    resp = client.post(
        f"/api/v1/eleicoes/{eleicao_terminal_habilitado.id}/terminal/abrir",
        headers=_headers(mesa_token),
    )
    assert resp.status_code == 400


def test_abrir_terminal_papel_invalido(client, eleicao_terminal_habilitado, eleitor_token):
    resp = client.post(
        f"/api/v1/eleicoes/{eleicao_terminal_habilitado.id}/terminal/abrir",
        headers=_headers(eleitor_token),
    )
    assert resp.status_code == 403


# --- listar chapas do terminal -------------------------------------------


def test_listar_chapas_terminal_somente_ativas(client, db_session, eleicao_terminal_habilitado, chapa_terminal, terminal_token):
    from app.models.candidato import Candidato
    from app.models.chapa import Chapa

    inativa = Chapa(id=uuid.uuid4(), eleicao_id=eleicao_terminal_habilitado.id, numero=22, nome="Inativa", ativa=False)
    inativa.candidatos.append(Candidato(id=uuid.uuid4(), nome="Outro", cargo="PRESIDENTE", ordem=1))
    db_session.add(inativa)
    db_session.commit()

    resp = client.get("/api/v1/terminal/chapas", headers=_headers(terminal_token))
    assert resp.status_code == 200
    numeros = [c["numero"] for c in resp.json()]
    assert 21 in numeros
    assert 22 not in numeros


def test_listar_chapas_terminal_papel_invalido(client, eleitor_token):
    resp = client.get("/api/v1/terminal/chapas", headers=_headers(eleitor_token))
    assert resp.status_code == 403


# --- registrar voto terminal ---------------------------------------------


def test_registrar_voto_terminal_sucesso(client, chapa_terminal, terminal_token):
    resp = client.post(
        "/api/v1/terminal/votos",
        json={"chapa_id": str(chapa_terminal.id)},
        headers=_headers(terminal_token),
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["mensagem"]
    assert "hash" not in data
    assert "comprovante" not in data


def test_registrar_voto_terminal_sem_eleitor_id(client, db_session, chapa_terminal, terminal_token):
    resp = client.post(
        "/api/v1/terminal/votos",
        json={"chapa_id": str(chapa_terminal.id)},
        headers=_headers(terminal_token),
    )
    assert resp.status_code == 201

    voto = db_session.query(Voto).filter_by(chapa_id=chapa_terminal.id).first()
    assert voto is not None
    assert voto.modo == "TERMINAL"
    assert "eleitor_id" not in Voto.__table__.columns.keys()


def test_registrar_voto_terminal_chapa_inativa(client, db_session, chapa_terminal, terminal_token):
    chapa_terminal.ativa = False
    db_session.commit()

    resp = client.post(
        "/api/v1/terminal/votos",
        json={"chapa_id": str(chapa_terminal.id)},
        headers=_headers(terminal_token),
    )
    assert resp.status_code == 400


def test_registrar_voto_terminal_kill_switch(client, db_session, eleicao_terminal_habilitado, chapa_terminal, terminal_token):
    eleicao_terminal_habilitado.modo_terminal_habilitado = False
    db_session.commit()

    resp = client.post(
        "/api/v1/terminal/votos",
        json={"chapa_id": str(chapa_terminal.id)},
        headers=_headers(terminal_token),
    )
    assert resp.status_code == 400


def test_registrar_voto_terminal_papel_invalido(client, chapa_terminal, eleitor_token):
    resp = client.post(
        "/api/v1/terminal/votos",
        json={"chapa_id": str(chapa_terminal.id)},
        headers=_headers(eleitor_token),
    )
    assert resp.status_code == 403


# --- upload de foto de chapa ----------------------------------------------


def test_upload_foto_chapa_sucesso(client, chapa_ativa, mesa_token, tmp_path, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "STATIC_DIR", str(tmp_path))

    resp = client.post(
        f"/api/v1/chapas/{chapa_ativa.id}/foto",
        headers=_headers(mesa_token),
        files={"arquivo": ("foto.png", b"conteudo-fake-png", "image/png")},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["foto_url"]
    assert data["foto_url"].endswith(".png")


def test_upload_foto_chapa_extensao_invalida(client, chapa_ativa, mesa_token, tmp_path, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "STATIC_DIR", str(tmp_path))

    resp = client.post(
        f"/api/v1/chapas/{chapa_ativa.id}/foto",
        headers=_headers(mesa_token),
        files={"arquivo": ("foto.txt", b"nao-e-imagem", "text/plain")},
    )
    assert resp.status_code == 400


def test_upload_foto_chapa_arquivo_grande(client, chapa_ativa, mesa_token, tmp_path, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "STATIC_DIR", str(tmp_path))
    monkeypatch.setattr(settings, "FOTO_MAX_MB", 1)

    resp = client.post(
        f"/api/v1/chapas/{chapa_ativa.id}/foto",
        headers=_headers(mesa_token),
        files={"arquivo": ("foto.png", b"x" * (1024 * 1024 + 1), "image/png")},
    )
    assert resp.status_code == 400


def test_upload_foto_chapa_papel_invalido(client, chapa_ativa, eleitor_token):
    resp = client.post(
        f"/api/v1/chapas/{chapa_ativa.id}/foto",
        headers=_headers(eleitor_token),
        files={"arquivo": ("foto.png", b"conteudo-fake-png", "image/png")},
    )
    assert resp.status_code == 403
