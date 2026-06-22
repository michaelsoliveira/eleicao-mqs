# SDD-06 — Convenções Backend

## Estrutura de pastas

```
backend/
  app/
    __init__.py
    main.py                 — FastAPI app, CORS, routers
    core/
      config.py             — Settings (pydantic-settings)
      database.py           — engine, SessionLocal, get_db
      security.py           — JWT, bcrypt
      deps.py               — get_current_user, require_papel
    models/
      base.py               — DeclarativeBase
      usuario.py
      eleicao.py
      eleitor.py
      chapa.py
      candidato.py
      voto.py
    schemas/
      auth.py
      eleicao.py
      chapa.py
      voto.py
      common.py             — Pagination, ErrorResponse
    services/
      auth_service.py
      eleicao_service.py
      chapa_service.py
      voto_service.py
      apuracao_service.py
    routes/
      auth.py
      eleicoes.py
      chapas.py
      votos.py
      apuracao.py
      eleitores.py
    migrations/
      versions/
  tests/
    conftest.py
    test_auth.py
    test_chapas.py
    test_votos.py
  alembic.ini
  requirements.txt
```

## Padrões

### Routes (thin)
```python
@router.post("/votos", status_code=201)
def registrar_voto(
    payload: VotoCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_papel(Papel.ELEITOR)),
):
    return voto_service.registrar_voto(db, usuario, payload)
```

### Services
- Primeiro arg: `db: Session`
- Levantar exceções de domínio → handler global converte em HTTP
- Transações: commit no service, não na route

### Models
- UUID primary keys: `uuid.uuid4`
- `created_at` com `server_default=func.now()`
- Relationships com `lazy="selectin"` onde lista em API

### Schemas Pydantic v2
- `model_config = ConfigDict(from_attributes=True)` em responses
- Schemas separados: `Create`, `Update`, `Response`

### Exceções customizadas
```python
class DomainError(Exception): ...
class NotFoundError(DomainError): ...
class ConflictError(DomainError): ...
class ForbiddenError(DomainError): ...
```

### Enums
```python
class Papel(str, Enum):
    ADMIN = "ADMIN"
    MESA = "MESA"
    ELEITOR = "ELEITOR"

class EleicaoStatus(str, Enum):
    RASCUNHO = "rascunho"
    ABERTA = "aberta"
    FECHADA = "fechada"
```

## Testes

- pytest + pytest-asyncio (se async)
- Fixture `db` com SQLite in-memory ou PostgreSQL test container
- Factory pattern para `Usuario`, `Chapa`, `Eleicao`

## requirements.txt (mínimo)

```
fastapi>=0.115.0
uvicorn[standard]>=0.32.0
sqlalchemy>=2.0.36
alembic>=1.14.0
psycopg2-binary>=2.9.10
pydantic>=2.10.0
pydantic-settings>=2.6.0
python-jose[cryptography]>=3.3.0
passlib[bcrypt]>=1.7.4
python-multipart>=0.0.12
pytest>=8.3.0
httpx>=0.28.0
ruff>=0.8.0
```
