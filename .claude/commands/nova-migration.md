---
name: nova-migration
description: Gera migração Alembic com checklist de segurança
---

Crie ou revise migração Alembic para o backend Eleição MQS.

## Passos

1. `cd backend && alembic check`
2. Se pendente: `alembic revision --autogenerate -m "descricao_clara"`
3. Revisar arquivo em `migrations/versions/` contra checklist em `.claude/specs/HARNESS.md`
4. `alembic upgrade head`
5. `pytest tests/` relacionados

## Checklist migration

- [ ] NOT NULL tem server_default ou migração em 2 etapas
- [ ] downgrade() inverte upgrade()
- [ ] Enums com CREATE/DROP TYPE
- [ ] Indexes em eleicao_id, matricula, numero (chapa)

Nunca rodar `upgrade head` em produção sem revisão humana.
