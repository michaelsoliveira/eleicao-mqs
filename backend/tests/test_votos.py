from app.models.voto import Voto


def _headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_voto_por_numero(client, eleicao_aberta, chapa_ativa, eleitor_logado):
    eleitor, token = eleitor_logado
    payload = {"eleicao_id": str(eleicao_aberta.id), "chapa_id": str(chapa_ativa.id), "modo": "NUMERO"}

    resp = client.post("/api/v1/votos", json=payload, headers=_headers(token))
    assert resp.status_code == 201
    data = resp.json()
    assert data["comprovante_hash"]
    assert data["votado_em"]


def test_voto_por_nome_modo(client, db_session, eleicao_aberta, chapa_ativa, eleitor_logado):
    eleitor, token = eleitor_logado
    payload = {"eleicao_id": str(eleicao_aberta.id), "chapa_id": str(chapa_ativa.id), "modo": "NOME"}

    resp = client.post("/api/v1/votos", json=payload, headers=_headers(token))
    assert resp.status_code == 201

    voto = db_session.query(Voto).filter_by(eleicao_id=eleicao_aberta.id).first()
    assert voto.modo == "NOME"


def test_voto_duplicado(client, eleicao_aberta, chapa_ativa, eleitor_logado):
    eleitor, token = eleitor_logado
    payload = {"eleicao_id": str(eleicao_aberta.id), "chapa_id": str(chapa_ativa.id), "modo": "NUMERO"}

    primeiro = client.post("/api/v1/votos", json=payload, headers=_headers(token))
    assert primeiro.status_code == 201

    segundo = client.post("/api/v1/votos", json=payload, headers=_headers(token))
    assert segundo.status_code == 409


def test_urna_fechada(client, db_session, eleicao_aberta, chapa_ativa, eleitor_logado):
    eleitor, token = eleitor_logado
    eleicao_aberta.status = "rascunho"
    db_session.commit()

    payload = {"eleicao_id": str(eleicao_aberta.id), "chapa_id": str(chapa_ativa.id), "modo": "NUMERO"}
    resp = client.post("/api/v1/votos", json=payload, headers=_headers(token))
    assert resp.status_code == 400


def test_chapa_inativa(client, db_session, eleicao_aberta, chapa_ativa, eleitor_logado):
    eleitor, token = eleitor_logado
    chapa_ativa.ativa = False
    db_session.commit()

    payload = {"eleicao_id": str(eleicao_aberta.id), "chapa_id": str(chapa_ativa.id), "modo": "NUMERO"}
    resp = client.post("/api/v1/votos", json=payload, headers=_headers(token))
    assert resp.status_code == 400


def test_voto_sem_eleitor_id():
    assert "eleitor_id" not in Voto.__table__.columns.keys()


def test_apuracao_sem_join_eleitor(client, eleicao_aberta, chapa_ativa, eleitor_logado, mesa_token):
    eleitor, token = eleitor_logado
    payload = {"eleicao_id": str(eleicao_aberta.id), "chapa_id": str(chapa_ativa.id), "modo": "NUMERO"}
    client.post("/api/v1/votos", json=payload, headers=_headers(token))

    resp = client.get(f"/api/v1/apuracao/{eleicao_aberta.id}", headers=_headers(mesa_token))
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_votos"] == 1
    assert data["chapas"][0]["votos"] == 1
