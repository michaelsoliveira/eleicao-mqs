def _payload(numero=12, nome="Renovar"):
    return {
        "eleicao_id": None,
        "numero": numero,
        "nome": nome,
        "slogan": "Juntos pela escola",
        "cor_destaque": "#2563EB",
        "candidatos": [
            {"nome": "Maria Silva", "cargo": "PRESIDENTE", "ordem": 1},
            {"nome": "João Santos", "cargo": "VICE", "ordem": 2},
        ],
    }


def _headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_criar_chapa_mesa(client, eleicao_aberta, mesa_token):
    payload = _payload()
    payload["eleicao_id"] = str(eleicao_aberta.id)

    resp = client.post("/api/v1/chapas", json=payload, headers=_headers(mesa_token))
    assert resp.status_code == 201
    data = resp.json()
    assert data["numero"] == 12
    assert len(data["candidatos"]) == 2


def test_numero_duplicado(client, eleicao_aberta, mesa_token):
    payload = _payload(numero=12, nome="Renovar")
    payload["eleicao_id"] = str(eleicao_aberta.id)
    client.post("/api/v1/chapas", json=payload, headers=_headers(mesa_token))

    payload2 = _payload(numero=12, nome="Outra Chapa")
    payload2["eleicao_id"] = str(eleicao_aberta.id)
    resp = client.post("/api/v1/chapas", json=payload2, headers=_headers(mesa_token))
    assert resp.status_code == 409


def test_nome_duplicado(client, eleicao_aberta, mesa_token):
    payload = _payload(numero=12, nome="Renovar")
    payload["eleicao_id"] = str(eleicao_aberta.id)
    client.post("/api/v1/chapas", json=payload, headers=_headers(mesa_token))

    payload2 = _payload(numero=13, nome="RENOVAR")
    payload2["eleicao_id"] = str(eleicao_aberta.id)
    resp = client.post("/api/v1/chapas", json=payload2, headers=_headers(mesa_token))
    assert resp.status_code == 409


def test_eleitor_lista_somente_ativas(client, eleicao_aberta, mesa_token, eleitor_token):
    ativa = _payload(numero=12, nome="Ativa")
    ativa["eleicao_id"] = str(eleicao_aberta.id)
    resp_ativa = client.post("/api/v1/chapas", json=ativa, headers=_headers(mesa_token))

    inativa = _payload(numero=13, nome="Inativa")
    inativa["eleicao_id"] = str(eleicao_aberta.id)
    resp_inativa = client.post("/api/v1/chapas", json=inativa, headers=_headers(mesa_token))
    inativa_id = resp_inativa.json()["id"]
    client.patch(f"/api/v1/chapas/{inativa_id}/desativar", headers=_headers(mesa_token))

    resp = client.get(f"/api/v1/chapas?eleicao_id={eleicao_aberta.id}", headers=_headers(eleitor_token))
    assert resp.status_code == 200
    numeros = [c["numero"] for c in resp.json()]
    assert 12 in numeros
    assert 13 not in numeros


def test_criar_sem_presidente(client, eleicao_aberta, mesa_token):
    payload = _payload()
    payload["eleicao_id"] = str(eleicao_aberta.id)
    payload["candidatos"] = [{"nome": "João Santos", "cargo": "VICE", "ordem": 1}]

    resp = client.post("/api/v1/chapas", json=payload, headers=_headers(mesa_token))
    assert resp.status_code == 422


def test_editar_numero_com_votos(client, eleicao_aberta, mesa_token, db_session):
    import uuid

    from app.models.chapa import Chapa

    payload = _payload(numero=12, nome="Com Votos")
    payload["eleicao_id"] = str(eleicao_aberta.id)
    chapa_id = client.post("/api/v1/chapas", json=payload, headers=_headers(mesa_token)).json()["id"]

    chapa = db_session.get(Chapa, uuid.UUID(chapa_id))
    chapa.votos_count = 1
    db_session.commit()

    resp = client.put(f"/api/v1/chapas/{chapa_id}", json={"numero": 20}, headers=_headers(mesa_token))
    assert resp.status_code == 409


def test_desativar_chapa(client, eleicao_aberta, mesa_token):
    payload = _payload()
    payload["eleicao_id"] = str(eleicao_aberta.id)
    chapa_id = client.post("/api/v1/chapas", json=payload, headers=_headers(mesa_token)).json()["id"]

    resp = client.patch(f"/api/v1/chapas/{chapa_id}/desativar", headers=_headers(mesa_token))
    assert resp.status_code == 200
    assert resp.json()["ativa"] is False
