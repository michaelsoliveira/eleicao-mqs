def test_eleitor_login_sucesso(client, eleicao_aberta):
    resp = client.post("/api/v1/auth/eleitor", json={"cpf": "04576213268", "nascimento": "15032008"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["access_token"]
    assert data["papel"] == "ELEITOR"
    assert data["redirect"] == "/urna"


def test_eleitor_cpf_formato_invalido(client, eleicao_aberta):
    resp = client.post("/api/v1/auth/eleitor", json={"cpf": "0457621326", "nascimento": "15032008"})
    assert resp.status_code == 422


def test_eleitor_nascimento_formato_invalido(client, eleicao_aberta):
    resp = client.post("/api/v1/auth/eleitor", json={"cpf": "04576213268", "nascimento": "1503200"})
    assert resp.status_code == 422


def test_eleitor_nascimento_data_invalida(client, eleicao_aberta):
    resp = client.post("/api/v1/auth/eleitor", json={"cpf": "04576213268", "nascimento": "32072008"})
    assert resp.status_code == 422


def test_eleitor_dob_errada(client, eleicao_aberta):
    resp_dob = client.post("/api/v1/auth/eleitor", json={"cpf": "04576213268", "nascimento": "16032008"})
    resp_cpf = client.post("/api/v1/auth/eleitor", json={"cpf": "11111111111", "nascimento": "15032008"})
    assert resp_dob.status_code == 401
    assert resp_cpf.status_code == 401
    assert resp_dob.json()["detail"] == resp_cpf.json()["detail"]


def test_eleitor_fora_whitelist(client, eleicao_aberta):
    resp = client.post("/api/v1/auth/eleitor", json={"cpf": "11111111111", "nascimento": "15032008"})
    assert resp.status_code == 401


def test_eleitor_ja_votou(client, eleicao_aberta, db_session):
    from app.models.eleitor import Eleitor

    eleitor = db_session.query(Eleitor).filter_by(eleicao_id=eleicao_aberta.id).first()
    eleitor.ja_votou = True
    db_session.commit()

    resp = client.post("/api/v1/auth/eleitor", json={"cpf": "04576213268", "nascimento": "15032008"})
    assert resp.status_code == 409


def test_cpf_nao_vaza_response(client, eleicao_aberta):
    resp = client.post("/api/v1/auth/eleitor", json={"cpf": "04576213268", "nascimento": "15032008"})
    assert "04576213268" not in resp.text


def test_staff_login_sucesso(client, usuario_admin):
    resp = client.post("/api/v1/auth/staff", json={"email": "admin@mqs.edu", "senha": "admin123"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["papel"] == "ADMIN"
    assert data["refresh_token"]


def test_staff_senha_errada(client, usuario_admin):
    resp = client.post("/api/v1/auth/staff", json={"email": "admin@mqs.edu", "senha": "errada"})
    assert resp.status_code == 401


def test_eleitor_token_sem_acesso_mesa(client, eleicao_aberta):
    login = client.post("/api/v1/auth/eleitor", json={"cpf": "04576213268", "nascimento": "15032008"})
    token = login.json()["access_token"]

    resp = client.post(
        "/api/v1/admin/eleitores/import/00000000-0000-0000-0000-000000000000",
        headers={"Authorization": f"Bearer {token}"},
        files={"arquivo": ("eleitores.csv", b"a,b,c,d,e")},
    )
    assert resp.status_code == 403
