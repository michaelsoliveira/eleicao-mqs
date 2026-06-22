---
name: implementar-fase
description: Implementa uma fase da SPEC_PLATAFORMA_VOTACAO com validação harness
---

Implemente a fase solicitada do projeto Eleição MQS.

## Passos

1. Leia `CLAUDE.md` e `.claude/specs/SPEC_PLATAFORMA_VOTACAO.md`
2. Leia o SDD do módulo em `.claude/specs/sdd/`
3. Siga `.claude/specs/SKILL_PLATAFORMA_VOTACAO.md` para ordem de arquivos
4. Aplique design system: `.claude/specs/sdd/05-design-system-magic.md`
5. Ao concluir, execute harness do módulo e marque CA-xx na SPEC

## Argumento

O usuário informará a fase (1, 2, 3 ou 4). Se não informar, pergunte.

## Regras

- Não pular fases
- `voto` nunca tem `eleitor_id`
- Validar com pytest e tsc antes de concluir
