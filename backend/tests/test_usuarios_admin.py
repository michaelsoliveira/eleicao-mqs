def _headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_listar_usuarios_admin(client, usuario_admin, usuario_mesa, admin_token):
    resp = client.get("/api/v1/admin/usuarios", headers=_headers(admin_token))
    assert resp.status_code == 200
    emails = {u["email"] for u in resp.json()}
    assert "admin@mqs.edu" in emails
    assert "mesa@mqs.edu" in emails


def test_criar_usuario_mesa(client, admin_token):
    resp = client.post(
        "/api/v1/admin/usuarios",
        json={
            "nome": "Nova Mesa",
            "email": "nova.mesa@mqs.edu",
            "senha": "senha1234",
            "papel": "MESA",
        },
        headers=_headers(admin_token),
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["papel"] == "MESA"
    assert data["email"] == "nova.mesa@mqs.edu"
    assert data["ativo"] is True
    assert "senha" not in data


def test_criar_usuario_admin(client, admin_token):
    resp = client.post(
        "/api/v1/admin/usuarios",
        json={
            "nome": "Outro Admin",
            "email": "outro.admin@mqs.edu",
            "senha": "senha1234",
            "papel": "ADMIN",
        },
        headers=_headers(admin_token),
    )
    assert resp.status_code == 201
    assert resp.json()["papel"] == "ADMIN"


def test_criar_usuario_email_duplicado(client, admin_token, usuario_mesa):
    resp = client.post(
        "/api/v1/admin/usuarios",
        json={
            "nome": "Duplicado",
            "email": usuario_mesa.email,
            "senha": "senha1234",
            "papel": "MESA",
        },
        headers=_headers(admin_token),
    )
    assert resp.status_code == 409


def test_criar_usuario_senha_curta(client, admin_token):
    resp = client.post(
        "/api/v1/admin/usuarios",
        json={
            "nome": "Curta",
            "email": "curta@mqs.edu",
            "senha": "123",
            "papel": "MESA",
        },
        headers=_headers(admin_token),
    )
    assert resp.status_code == 422


def test_usuarios_mesa_sem_permissao(client, mesa_token):
    resp = client.get("/api/v1/admin/usuarios", headers=_headers(mesa_token))
    assert resp.status_code == 403


def test_desativar_usuario(client, admin_token, usuario_mesa):
    resp = client.patch(
        f"/api/v1/admin/usuarios/{usuario_mesa.id}/desativar",
        headers=_headers(admin_token),
    )
    assert resp.status_code == 200
    assert resp.json()["ativo"] is False


def test_desativar_propria_conta(client, usuario_admin, admin_token):
    resp = client.patch(
        f"/api/v1/admin/usuarios/{usuario_admin.id}/desativar",
        headers=_headers(admin_token),
    )
    assert resp.status_code == 403
