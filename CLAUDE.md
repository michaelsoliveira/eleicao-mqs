# Eleição MQS — Plataforma de Votação para Grêmio Estudantil

Sistema web para condução de eleições do grêmio estudantil: autenticação de eleitores,
cadastro de chapas, votação por número ou por nome, apuração e painel administrativo.

---

## Stack

| Camada | Tecnologia |
|--------|------------|
| API | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic |
| Banco | PostgreSQL 16 |
| Frontend | Next.js 15 App Router, TypeScript, TanStack Query v5 |
| UI | shadcn/ui + **Magic UI** (animações, destaques visuais) |
| Estilo | Tailwind CSS 4, tema **light** com cores de destaque |
| Auth eleitor | CPF (11 dígitos) + nascimento DDMMYYYY (8 dígitos), somente números |
| Auth staff | E-mail/matricula + senha, JWT, RBAC ADMIN/MESA |

---

## Papéis (RBAC)

| Papel | Código | Permissões |
|-------|--------|------------|
| Administrador | `ADMIN` | Configurar eleição, importar eleitores, gerenciar usuários |
| Mesa eleitoral | `MESA` | Cadastrar/editar chapas, abrir/fechar urna, apuração |
| Eleitor | `ELEITOR` | Entrar com CPF + data nascimento (lista importada) e registrar **um** voto |

---

## Estrutura do repositório

```
backend/
  app/
    core/           — config, security, deps
    models/         — SQLAlchemy (um arquivo por entidade)
    schemas/        — Pydantic request/response
    services/       — regras de negócio (sem HTTP)
    routes/         — routers FastAPI (thin)
    migrations/     — Alembic

frontend/
  src/
    app/            — App Router (páginas)
    components/
      ui/           — shadcn/ui
      magic/        — wrappers Magic UI
      election/     — componentes de domínio
    lib/            — api client, tokens, utils
    hooks/
    types/

.claude/
  specs/            — SDDs, SPECs, HARNESS, SKILLS
  skills/           — skills invocáveis
  commands/         — slash commands
  agents/           — subagentes especializados
  rules/            — regras modulares por camada
```

---

## Fluxo SDD (Specification-Driven Development)

1. **Ler** `.claude/specs/README.md` e o SDD do módulo alvo.
2. **Implementar** por fase (`Fase 1`, `Fase 2`…) respeitando IDs `RB-xx`, `RF-xx`, `RN-xx`.
3. **Validar** com `.claude/specs/HARNESS.md` e harness do módulo antes de concluir.
4. **Marcar** critérios de aceite `CA-xx` como concluídos na spec.

---

## Regras de desenvolvimento

### Sempre
- Services recebem `db: Session` como primeiro argumento
- Toda tabela nova tem migração Alembic antes de uso em produção
- Frontend usa TanStack Query para dados do servidor
- Voto é **secreto**: nunca associar `eleitor_id` ao registro de voto em consultas de apuração
- Componentes visuais seguem `.claude/specs/sdd/05-design-system-magic.md`

### Nunca
- Commitar `.env` ou secrets
- Expor qual chapa um eleitor votou (nem em logs)
- Permitir segundo voto do mesmo eleitor na mesma eleição
- `git push --force` em `main`
- SQL raw em código de produto (usar ORM)

### Convenções de nome
- Modelos Python: `PascalCase` (`Chapa`, `Voto`)
- Tabelas DB: `snake_case` (`chapa`, `voto`)
- Rotas API: `/kebab-case` (`/api/v1/chapas`)
- Componentes React: `PascalCase` (`UrnaVotacao`)
- Hooks: `use-kebab-case` (`use-eleicao-ativa`)

---

## Documentação de referência

| Documento | Assunto |
|-----------|---------|
| `.claude/specs/README.md` | Índice completo das specs |
| `.claude/specs/HARNESS.md` | Comandos de validação e qualidade |
| `.claude/specs/sdd/01-arquitetura-sistema.md` | Arquitetura e fluxos |
| `.claude/specs/sdd/02-autenticacao.md` | Login, JWT, RBAC |
| `.claude/specs/sdd/03-cadastro-chapas.md` | CRUD de chapas |
| `.claude/specs/sdd/04-votacao.md` | Urna: voto por número e por nome |
| `.claude/specs/sdd/05-design-system-magic.md` | Magic UI + tokens light |
| `.claude/specs/SPEC_PLATAFORMA_VOTACAO.md` | Spec executável (fases) |

## Commands disponíveis

| Comando | Uso |
|---------|-----|
| `/implementar-fase` | Implementar fase de uma SPEC com validação harness |
| `/validar-entrega` | Rodar harness completo antes de PR |
| `/nova-migration` | Gerar migração Alembic com checklist |
| `/design-review` | Revisar UI contra design system Magic |
