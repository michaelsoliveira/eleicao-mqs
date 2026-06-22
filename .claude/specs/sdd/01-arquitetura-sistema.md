# SDD-01 — Arquitetura do Sistema

## Visão geral

Eleição MQS é uma plataforma web para condução de eleições do grêmio estudantil.
Permite autenticação de eleitores, cadastro de chapas pela mesa eleitoral e votação
com escolha por **número** ou por **nome** da chapa, com apuração em tempo real.

## Diagrama de componentes

```
                    ┌─────────────────────────────────┐
                    │         Navegador (HTTPS)        │
                    └──────────────┬──────────────────┘
                                   │
              ┌────────────────────▼────────────────────┐
              │     Frontend — Next.js 15 (:3000)        │
              │     App Router · TanStack Query          │
              │     shadcn/ui + Magic UI (light theme)   │
              └────────────────────┬────────────────────┘
                                   │ REST /api/v1
              ┌────────────────────▼────────────────────┐
              │     Backend API — FastAPI (:8000)        │
              │     JWT · RBAC · Services · Routes       │
              └────────────────────┬────────────────────┘
                                   │
              ┌────────────────────▼────────────────────┐
              │           PostgreSQL 16                  │
              │     eleicao · eleitor · chapa · voto     │
              └─────────────────────────────────────────┘
```

## Entidades principais

| Entidade | Descrição |
|----------|-----------|
| `Eleicao` | Ciclo eleitoral (ano, status: rascunho/aberta/fechada) |
| `Usuario` | Conta staff (admin, mesa) — e-mail + senha |
| `Eleitor` | Whitelist por eleição (CPF, data nascimento, turma, já votou) |
| `Chapa` | Conjunto candidato à diretoria (número, nome, slogan, ativa) |
| `Candidato` | Membro da chapa (nome, cargo: presidente/vice/...) |
| `Voto` | Registro anônimo (chapa_id, eleicao_id, timestamp) — **sem eleitor_id** |
| `ComprovanteVoto` | Hash que prova que eleitor votou, sem revelar escolha |

## Modelo de sigilo do voto

```
RN-01: Tabela `voto` NÃO possui coluna `eleitor_id`.
RN-02: Tabela `eleitor` possui `ja_votou: bool` e `comprovante_hash`.
RN-03: Apuração agrega apenas `COUNT(voto) GROUP BY chapa_id`.
RN-04: Logs de aplicação nunca registram chapa escolhida + identificador do eleitor.
```

## Serviços

### Backend API (`backend/`)

- **FastAPI** com prefixo `/api/v1`
- **SQLAlchemy 2** + **Alembic**
- **JWT** access (15 min) + refresh (7 dias)
- Camadas: `routes` → `services` → `models`

### Frontend (`frontend/`)

- **Next.js 15** App Router
- **TanStack Query** para estado servidor
- **Magic UI** para animações e destaques visuais
- Tema **light** com tokens em `src/styles/design-tokens.css`

## Rotas de página (frontend)

| Rota | Papel | Função |
|------|-------|--------|
| `/votar` | público | Entrada eleitor (CPF + data nascimento) |
| `/login` | público | Entrada staff (mesa/admin) |
| `/urna` | ELEITOR | Interface de votação |
| `/comprovante` | ELEITOR | Exibe hash após votar |
| `/mesa/chapas` | MESA, ADMIN | CRUD chapas |
| `/mesa/apuracao` | MESA, ADMIN | Resultados parciais/finais |
| `/admin/eleicoes` | ADMIN | Configurar eleição |
| `/admin/eleitores` | ADMIN | Importar/listar eleitores |

## API REST (resumo)

| Método | Endpoint | Papel |
|--------|----------|-------|
| POST | `/auth/eleitor` | público (CPF + data nascimento) |
| POST | `/auth/staff` | público (e-mail + senha) |
| POST | `/auth/refresh` | autenticado |
| GET | `/eleicoes/ativa` | autenticado |
| GET | `/chapas?eleicao_id=` | ELEITOR (lista para urna) |
| POST | `/chapas` | MESA |
| PUT | `/chapas/{id}` | MESA |
| POST | `/votos` | ELEITOR |
| GET | `/apuracao/{eleicao_id}` | MESA, ADMIN |

## Fluxos principais

### Entrada do eleitor e acesso à urna

```
Eleitor → POST /auth/eleitor { cpf: "04576213268", nascimento: "04071987" }
       → Valida contra whitelist (eleitor importado)
       → JWT access (papel ELEITOR)
       → Se eleicao.aberta e !ja_votou → /urna
       → Se ja_votou → /comprovante
```

### Entrada staff (mesa/admin)

```
Staff → POST /auth/staff {login, senha}
     → JWT access + refresh
     → Redirect /mesa/* ou /admin/*
```

### Votação por número

```
Eleitor → digita número (ex: 12)
       → POST /votos {eleicao_id, chapa_id, modo: "numero"}
       → Service valida: urna aberta, não votou, chapa ativa
       → Insere voto (sem eleitor_id), marca eleitor.ja_votou
       → Retorna comprovante_hash
```

### Votação por nome

```
Eleitor → busca/autocomplete nome da chapa
       → seleciona chapa na lista
       → POST /votos {eleicao_id, chapa_id, modo: "nome"}
       → (mesmo fluxo de persistência)
```

## Variáveis de ambiente

| Variável | Onde | Propósito |
|----------|------|-----------|
| `DATABASE_URL` | backend | PostgreSQL |
| `SECRET_KEY` | backend | Assinatura JWT |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | backend | TTL access token (default 15) |
| `REFRESH_TOKEN_EXPIRE_DAYS` | backend | TTL refresh (default 7) |
| `CORS_ORIGINS` | backend | Origens do frontend |
| `NEXT_PUBLIC_API_URL` | frontend | URL da API |

## Infraestrutura local

```yaml
# docker-compose.yml (a criar na Fase 1)
services:
  db:      postgres:16-alpine
  api:     backend (uvicorn)
  web:     frontend (next dev)
```

## Referências cruzadas

- Autenticação: [02-autenticacao.md](./02-autenticacao.md)
- Chapas: [03-cadastro-chapas.md](./03-cadastro-chapas.md)
- Votação: [04-votacao.md](./04-votacao.md)
- Design: [05-design-system-magic.md](./05-design-system-magic.md)
