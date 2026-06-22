# HARNESS — Infraestrutura de Validação

Define como rodar testes, type checks e validações de qualidade no projeto Eleição MQS.
Claude usa este documento para saber o que executar antes de considerar uma tarefa concluída.

---

## Comandos por camada

### Backend (FastAPI/Python)

```bash
# Ambiente virtual (primeira vez)
cd backend && python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt

# Lint
cd backend && python -m ruff check app/

# Formatação
cd backend && python -m ruff format --check app/

# Testes
cd backend && pytest tests/ -v

# Verificar migração pendente
cd backend && alembic check

# Aplicar migrations
cd backend && alembic upgrade head
```

### Frontend (Next.js/TypeScript)

```bash
# Instalar dependências (primeira vez)
cd frontend && npm install

# Type check — SEMPRE rodar após edições
cd frontend && npx tsc --noEmit

# Lint
cd frontend && npx eslint src/ --ext .ts,.tsx

# Build (verifica erros de compilação)
cd frontend && npm run build
```

### Docker (desenvolvimento)

```bash
# Subir PostgreSQL + API + Frontend
docker compose up -d

# Logs
docker compose logs -f api
```

---

## Regras de qualidade por operação

### Ao criar ou modificar model SQLAlchemy
1. `alembic check` — verificar migration pendente
2. Gerar: `alembic revision --autogenerate -m "descricao"`
3. Revisar arquivo gerado (migration checklist abaixo)
4. `alembic upgrade head`
5. `pytest tests/` nos testes do model

### Ao criar ou modificar serviço backend
1. Lógica em `services/`, nunca em `routes/`
2. Sem SQL raw (`text()`) sem justificativa documentada
3. `ruff check` no arquivo modificado
4. Teste unitário do service

### Ao criar ou modificar componente/página frontend
1. `npx tsc --noEmit` após qualquer mudança
2. Verificar conformidade com `sdd/05-design-system-magic.md`
3. Componentes Magic UI em `components/magic/`

### Ao modificar autenticação
1. Ver harness: [HARNESS_AUTH.md](./HARNESS_AUTH.md)
2. Testar login eleitor, mesa e admin
3. Verificar expiração de token e refresh

### Ao modificar votação
1. Ver harness: [HARNESS_VOTACAO.md](./HARNESS_VOTACAO.md)
2. **Crítico**: grep por `eleitor_id` em queries de `voto` — só permitido em `ja_votou`, nunca em apuração
3. Testar voto duplicado (deve retornar 409)

### Ao modificar chapas
1. Ver harness: [HARNESS_CHAPAS.md](./HARNESS_CHAPAS.md)
2. Numeração única por eleição
3. Chapa inativa não aparece na urna

---

## Harness por módulo

| Módulo | Documento |
|--------|-----------|
| Autenticação | [HARNESS_AUTH.md](./HARNESS_AUTH.md) |
| Chapas | [HARNESS_CHAPAS.md](./HARNESS_CHAPAS.md) |
| Votação | [HARNESS_VOTACAO.md](./HARNESS_VOTACAO.md) |

---

## Migration checklist

Antes de `alembic upgrade head` em produção:

- [ ] Coluna nova NOT NULL → tem `server_default` ou migração em duas etapas
- [ ] Coluna removida → sem referências no código (grep confirmado)
- [ ] Enum novo → `CREATE TYPE` no upgrade, `DROP TYPE` no downgrade
- [ ] FK nova → tabela destino existe na mesma ou migração anterior
- [ ] Index em `eleicao_id`, `matricula`, `numero` (chapa)
- [ ] `downgrade()` é inverso real de `upgrade()`
- [ ] Testada em banco de desenvolvimento

---

## Checklist de entrega (PR)

```bash
# Simular CI localmente
cd backend  && ruff check app/ && pytest tests/ -q
cd frontend && npx tsc --noEmit && npm run build
```

- [ ] Todos os `CA-xx` da fase implementada marcados na SPEC
- [ ] Nenhum secret em diff
- [ ] Migrations incluídas se models mudaram
- [ ] UI revisada contra design system light + destaques

---

## Hooks recomendados

Configurar em `.claude/settings.local.json` (não commitar):

- **PreToolUse[Bash]**: bloquear `git push --force`, `DROP TABLE` sem confirmação
- **PostToolUse[Write em models/]**: lembrar `alembic check`
- **PostToolUse[Write em frontend/src/]**: lembrar `tsc --noEmit`
