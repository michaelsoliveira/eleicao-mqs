# Eleição MQS

Plataforma de votação para eleição do grêmio estudantil.

## Documentação

O desenvolvimento é guiado por **Specification-Driven Development (SDD)**.

| Recurso | Caminho |
|---------|---------|
| Contexto do projeto | [CLAUDE.md](./CLAUDE.md) |
| Índice das specs | [.claude/specs/README.md](./.claude/specs/README.md) |
| Spec executável | [.claude/specs/SPEC_PLATAFORMA_VOTACAO.md](./.claude/specs/SPEC_PLATAFORMA_VOTACAO.md) |
| Harness | [.claude/specs/HARNESS.md](./.claude/specs/HARNESS.md) |

## Funcionalidades

- Autenticação eleitor: CPF + data de nascimento (lista importada)
- Autenticação staff: e-mail/senha (admin e mesa)
- Cadastro de chapas pela mesa eleitoral
- Urna com escolha por **número** ou por **nome**
- Apuração em tempo real com sigilo do voto
- UI light com **Magic UI** e cores de destaque

## Claude Code

```bash
# Implementar fase 1
/implementar-fase 1

# Validar antes de PR
/validar-entrega
```

## Desenvolvimento local

```bash
docker compose up -d
```

## Produção (nginx + SSL)

Domínios:
- Frontend: `https://mqs.amapadev.com.br`
- API: `https://mqs-api.amapadev.com.br`

**Pré-requisitos:** DNS A/AAAA dos dois domínios apontando para o servidor; portas 80 e 443 abertas.

```bash
cp .env.prod.example .env.prod
# Edite .env.prod (POSTGRES_PASSWORD, SECRET_KEY, CERTBOT_EMAIL)

# 1) Subir stack e emitir certificados (primeira vez)
chmod +x scripts/init-letsencrypt.sh
export CERTBOT_EMAIL=admin@amapadev.com.br
./scripts/init-letsencrypt.sh

# 2) Deploys seguintes
docker compose -f docker-compose.prod.yml up -d --build

# Seed (opcional, uma vez)
docker compose -f docker-compose.prod.yml exec api python -m scripts.seed_admin
```

Renovação SSL: serviço `certbot` no compose + reload do nginx a cada 6h.

Teste Let's Encrypt (staging): `CERTBOT_STAGING=1 ./scripts/init-letsencrypt.sh`

## Stack

- Backend: FastAPI + PostgreSQL
- Frontend: Next.js 15 + shadcn/ui + Magic UI

## Status

Especificações técnicas criadas — implementação pendente (Fases 1–4).
