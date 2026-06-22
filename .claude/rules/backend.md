---
description: Padrões FastAPI e SQLAlchemy para backend eleicao-mqs
globs: backend/**/*
alwaysApply: false
---

# Backend — Eleição MQS

- Lógica em `services/`, routes apenas delegam
- `db: Session` como primeiro argumento dos services
- Sem SQL raw; usar SQLAlchemy ORM
- Exceções de domínio → HTTP via handler global
- Toda tabela nova precisa migration Alembic antes de uso
- Model `Voto` nunca terá coluna `eleitor_id`

```python
# ✅ Route thin
@router.post("/votos", status_code=201)
def registrar_voto(payload: VotoCreate, db: Session = Depends(get_db), ...):
    return voto_service.registrar_voto(db, usuario, payload)
```
