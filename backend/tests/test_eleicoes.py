def _headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_criar_eleicao(client, admin_token):
    resp = client.post("/api/v1/eleicoes", json={"ano": 2027, "nome": "Eleição 2027"}, headers=_headers(admin_token))
    assert resp.status_code == 201
    data = resp.json()
    assert data["status"] == "rascunho"


def test_listar_eleicoes(client, eleicao_aberta, mesa_token):
    resp = client.get("/api/v1/eleicoes", headers=_headers(mesa_token))
    assert resp.status_code == 200
    assert any(e["id"] == str(eleicao_aberta.id) for e in resp.json())


def test_atualizar_eleicao(client, admin_token):
    criada = client.post("/api/v1/eleicoes", json={"ano": 2030, "nome": "Original"}, headers=_headers(admin_token))
    eleicao_id = criada.json()["id"]

    resp = client.put(
        f"/api/v1/eleicoes/{eleicao_id}", json={"ano": 2031, "nome": "Editada"}, headers=_headers(admin_token)
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["ano"] == 2031
    assert data["nome"] == "Editada"


def test_atualizar_eleicao_fechada_bloqueado(client, db_session, eleicao_aberta, admin_token):
    from app.models.eleicao import EleicaoStatus

    eleicao_aberta.status = EleicaoStatus.FECHADA.value
    db_session.commit()

    resp = client.put(
        f"/api/v1/eleicoes/{eleicao_aberta.id}",
        json={"ano": 2099, "nome": "Não deveria"},
        headers=_headers(admin_token),
    )
    assert resp.status_code == 409


def test_abrir_sem_chapa_ativa(client, admin_token):
    criada = client.post("/api/v1/eleicoes", json={"ano": 2028, "nome": "Sem chapa"}, headers=_headers(admin_token))
    eleicao_id = criada.json()["id"]

    resp = client.patch(f"/api/v1/eleicoes/{eleicao_id}/abrir", headers=_headers(admin_token))
    assert resp.status_code == 409


def test_abrir_fecha_outras_abertas(client, db_session, eleicao_aberta, chapa_ativa, admin_token):
    from app.models.eleicao import Eleicao, EleicaoStatus
    import uuid

    nova = Eleicao(id=uuid.uuid4(), ano=2029, nome="Nova", status=EleicaoStatus.RASCUNHO.value)
    db_session.add(nova)
    from app.models.chapa import Chapa
    from app.models.candidato import Candidato

    chapa_nova = Chapa(id=uuid.uuid4(), eleicao_id=nova.id, numero=1, nome="Unica", ativa=True)
    chapa_nova.candidatos.append(Candidato(id=uuid.uuid4(), nome="Pres", cargo="PRESIDENTE", ordem=1))
    db_session.add(chapa_nova)
    db_session.commit()

    resp = client.patch(f"/api/v1/eleicoes/{nova.id}/abrir", headers=_headers(admin_token))
    assert resp.status_code == 200

    db_session.refresh(eleicao_aberta)
    assert eleicao_aberta.status == EleicaoStatus.FECHADA.value


def test_listar_eleitores_admin(client, eleicao_aberta, admin_token):
    resp = client.get(f"/api/v1/admin/eleitores?eleicao_id={eleicao_aberta.id}", headers=_headers(admin_token))
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2
    assert "cpf" not in data[0]


def test_desativar_eleitor(client, db_session, eleicao_aberta, admin_token):
    from app.models.eleitor import Eleitor

    eleitor = db_session.query(Eleitor).filter_by(eleicao_id=eleicao_aberta.id).first()
    resp = client.patch(f"/api/v1/admin/eleitores/{eleitor.id}/desativar", headers=_headers(admin_token))
    assert resp.status_code == 200
    assert resp.json()["ativo"] is False
