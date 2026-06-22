---
name: validar-entrega
description: Executa harness completo antes de PR ou conclusão de tarefa
---

Valide a entrega atual do projeto Eleição MQS.

## Executar

```bash
cd backend && ruff check app/ && pytest tests/ -v
cd frontend && npx tsc --noEmit && npm run build
```

## Harness por módulo (se alterado)

- Auth: `.claude/specs/HARNESS_AUTH.md`
- Chapas: `.claude/specs/HARNESS_CHAPAS.md`
- Votação: `.claude/specs/HARNESS_VOTACAO.md` (incluir auditoria sigilo)

## Relatório

Liste:
- Comandos executados e resultado
- CA-xx pendentes na SPEC
- Problemas encontrados e correções necessárias
