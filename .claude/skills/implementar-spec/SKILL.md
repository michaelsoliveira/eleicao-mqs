---
name: implementar-spec
description: Implementa fases da SPEC_PLATAFORMA_VOTACAO seguindo SDDs e valida com harness. Use quando o usuário pedir implementar fase, módulo ou feature da plataforma de votação eleicao-mqs.
---

# Implementar Spec (SDD)

## Workflow

1. Ler `CLAUDE.md` e `.claude/specs/SPEC_PLATAFORMA_VOTACAO.md`
2. Identificar fase e SDD do módulo (auth, chapas, votação, design)
3. Implementar requisitos `RB-xx` e `RF-xx` da fase
4. Rodar harness do módulo (ver `.claude/specs/HARNESS_*.md`)
5. Marcar `CA-xx` concluídos na SPEC

## Ordem obrigatória

Fase 1 → 2 → 3 → 4. Não pular fases.

## Regras críticas

- Tabela `voto` **sem** `eleitor_id`
- UI: tema light + Magic UI (ver `sdd/05-design-system-magic.md`)
- Services recebem `db: Session` como primeiro argumento

## Validação

```bash
cd backend && ruff check app/ && pytest tests/ -v
cd frontend && npx tsc --noEmit
```

Ver `.claude/specs/HARNESS.md` para checklist completo.

## Referências

- `.claude/specs/SKILL_PLATAFORMA_VOTACAO.md` — ordem detalhada de arquivos
- `.claude/specs/sdd/` — design documents por módulo
