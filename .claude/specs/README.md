# Especificações técnicas — Eleição MQS

Documentação para **implementação assistida** (Claude Code / Cursor Agent).
Cada arquivo é um SDD executável, spec de feature, skill ou harness de validação.

> **Ponto de entrada**: ler `../../CLAUDE.md` antes de qualquer sessão de desenvolvimento.

---

## Índice

### SDDs de arquitetura (sdd/)

| Documento | Assunto |
|-----------|---------|
| [sdd/01-arquitetura-sistema.md](./sdd/01-arquitetura-sistema.md) | Componentes, infra, fluxos de dados |
| [sdd/02-autenticacao.md](./sdd/02-autenticacao.md) | Auth dual (CPF+DOB / staff), import CSV eleitores |
| [sdd/03-cadastro-chapas.md](./sdd/03-cadastro-chapas.md) | CRUD chapas, candidatos, numeração |
| [sdd/04-votacao.md](./sdd/04-votacao.md) | Urna: escolha por número e por nome |
| [sdd/05-design-system-magic.md](./sdd/05-design-system-magic.md) | Magic UI, tokens light, cores de destaque |
| [sdd/06-convencoes-backend.md](./sdd/06-convencoes-backend.md) | Padrões FastAPI/SQLAlchemy/Alembic |
| [sdd/07-convencoes-frontend.md](./sdd/07-convencoes-frontend.md) | Padrões Next.js/TanStack Query/Magic UI |

### Specs de features (implementação)

| Documento | Objetivo | Status |
|-----------|----------|--------|
| [SPEC_PLATAFORMA_VOTACAO.md](./SPEC_PLATAFORMA_VOTACAO.md) | Plataforma completa (fases 1–4) | **A implementar** |
| [SDD_PLATAFORMA_VOTACAO.md](./SDD_PLATAFORMA_VOTACAO.md) | SDD consolidado da plataforma | Referência |
| [SKILL_PLATAFORMA_VOTACAO.md](./SKILL_PLATAFORMA_VOTACAO.md) | Skill: ordem de implementação | Referência |

### Harness e validação

| Documento | Propósito |
|-----------|-----------|
| [HARNESS.md](./HARNESS.md) | Comandos globais de test/typecheck/lint |
| [HARNESS_AUTH.md](./HARNESS_AUTH.md) | Validação do módulo de autenticação |
| [HARNESS_CHAPAS.md](./HARNESS_CHAPAS.md) | Validação do cadastro de chapas |
| [HARNESS_VOTACAO.md](./HARNESS_VOTACAO.md) | Validação da urna e sigilo do voto |

---

## Como usar no Claude Code

1. **Abra** o repositório `eleicao-mqs` como workspace.
2. **Escolha uma spec** e peça: *"Implemente a Fase 1 da SPEC_PLATAFORMA_VOTACAO seguindo RB-xx e RF-xx"*.
3. **Respeite** a arquitetura em `sdd/01-arquitetura-sistema.md`.
4. **Valide** com `HARNESS.md` e harness do módulo antes de marcar fase concluída.
5. **Aplique** o design system em `sdd/05-design-system-magic.md` em toda UI nova.

### Convenções de IDs

| Prefixo | Significado |
|---------|-------------|
| `RB-xx` | Requisito backend |
| `RF-xx` | Requisito frontend |
| `CA-xx` | Critério de aceite |
| `RN-xx` | Regra de negócio |
| `Fase N` | Entrega incremental |

---

## Stack

| Camada | Tecnologia |
|--------|------------|
| API | FastAPI, Pydantic v2, SQLAlchemy 2, Alembic |
| Banco | PostgreSQL 16 |
| Frontend | Next.js 15, TypeScript, shadcn/ui, Magic UI, TanStack Query |
| Auth | JWT — eleitor (CPF+DOB) e staff (senha) |

---

*Criado: junho/2026*
