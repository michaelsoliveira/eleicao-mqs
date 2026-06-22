# SKILL — Plataforma de Votação Grêmio Estudantil

> **Tipo:** Feature Skill — guia de implementação assistida (Claude Code)
> **Versão:** 1.1 | **Status:** A implementar
> **Pré-requisito:** Ler `CLAUDE.md` e `SPEC_PLATAFORMA_VOTACAO.md`

---

## 1. Objetivo

Implementar a plataforma Eleição MQS em 4 fases incrementais, seguindo SDDs e
validando cada entrega com harness antes de avançar.

---

## 2. Ordem de implementação

### Fase 1 — Fundação
1. `docker-compose.yml` + `backend/requirements.txt`
2. `backend/app/core/` (config, database, security, deps)
3. Models: `Usuario` (ADMIN/MESA), `Eleicao`, `Eleitor` (whitelist) + migration
4. `auth_service` — login eleitor (CPF+DOB) e staff (senha)
5. `eleitor_import_service` + `routes/admin/eleitores.py`
6. `scripts/seed_admin.py` — admin, mesa, eleitores whitelist
7. Scaffold `frontend/` (Next.js 15 + Tailwind + shadcn)
8. `design-tokens.css` + componentes magic base
9. `votar/page.tsx` + `login/page.tsx` + `admin/eleitores/page.tsx`
10. `auth-context` (sessão eleitor vs staff)
11. Testes `test_auth.py` + `test_eleitor_import.py`
12. **Validar:** HARNESS_AUTH + CA-F01..CA-F09

### Fase 2 — Chapas
1. Models `Chapa`, `Candidato` + migration
2. `chapa_service` + `routes/chapas.py`
3. `mesa/chapas/page.tsx` + `chapa-form` + `chapa-card`
4. `use-chapas.ts`
5. Testes `test_chapas.py`
6. **Validar:** HARNESS_CHAPAS + CA-F10..CA-F13

### Fase 3 — Votação
1. Model `Voto` (sem eleitor_id!) + migration
2. `voto_service` com transação FOR UPDATE
3. `routes/votos.py` + `apuracao_service` (básico)
4. `urna/page.tsx` + tabs número/nome
5. `confirmar-voto-dialog` + `comprovante/page.tsx`
6. Rotas abrir/fechar eleição
7. Testes `test_votos.py` + auditoria sigilo
8. **Validar:** HARNESS_VOTACAO + CA-F14..CA-F19

### Fase 4 — Apuração e gestão
1. `mesa/apuracao/page.tsx` + NumberTicker
2. `admin/eleicoes/page.tsx` — CRUD eleição
3. Gestão eleitores (listar, desativar) em `/admin/eleitores`
4. **Validar:** CA-F20..CA-F22 + HARNESS completo

---

## 3. Arquivos por fase (checklist)

### Fase 1 — criar
```
docker-compose.yml
backend/app/main.py
backend/app/core/*
backend/app/models/usuario.py, eleicao.py, eleitor.py
backend/app/schemas/auth.py, eleitor.py
backend/app/services/auth_service.py
backend/app/services/eleitor_import_service.py
backend/app/routes/auth.py
backend/app/routes/admin/eleitores.py
backend/scripts/seed_admin.py
backend/tests/test_auth.py
backend/tests/test_eleitor_import.py
frontend/src/app/votar/page.tsx
frontend/src/app/login/page.tsx
frontend/src/app/admin/eleitores/page.tsx
frontend/src/styles/design-tokens.css
frontend/src/components/magic/shimmer-button.tsx
frontend/src/components/auth/numeric-input.tsx
frontend/src/components/auth/eleitor-login-form.tsx
frontend/src/components/auth/staff-login-form.tsx
frontend/src/context/auth-context.tsx
```

### Fase 2 — criar
```
backend/app/models/chapa.py, candidato.py
backend/app/services/chapa_service.py
backend/app/routes/chapas.py
frontend/src/app/mesa/chapas/page.tsx
frontend/src/components/election/*
```

### Fase 3 — criar
```
backend/app/models/voto.py
backend/app/services/voto_service.py
backend/app/routes/votos.py
frontend/src/app/urna/page.tsx
frontend/src/app/comprovante/page.tsx
```

### Fase 4 — criar
```
backend/app/services/apuracao_service.py  (completo)
backend/app/routes/apuracao.py
backend/app/routes/admin/eleicoes.py
frontend/src/app/mesa/apuracao/page.tsx
frontend/src/app/admin/eleicoes/page.tsx
```

---

## 4. Regras para o agente

1. **Nunca** adicionar `eleitor_id` em `Voto`
2. **Eleitor** autentica com CPF+DOB — sem senha, sem registro em `usuario`
3. **Import CSV** é Fase 1 — obrigatório antes de testar login eleitor
4. **Sempre** rodar harness da fase antes de concluir
5. **Sempre** aplicar design system em UI nova
6. Services em `services/`, routes thin

---

## 5. Prompts sugeridos

```
Implemente a Fase 1 da SPEC_PLATAFORMA_VOTACAO seguindo
sdd/02-autenticacao.md e sdd/05-design-system-magic.md.
Inclua import CSV de eleitores e auth dual (eleitor/staff).
Valide com HARNESS_AUTH ao final.
```

```
Implemente a urna (Fase 3) com voto por número e por nome.
Execute a auditoria de sigilo do HARNESS_VOTACAO.
```

---

## 6. Referências

- [SPEC_PLATAFORMA_VOTACAO.md](./SPEC_PLATAFORMA_VOTACAO.md)
- [HARNESS.md](./HARNESS.md)
- Skill invocável: `.claude/skills/implementar-spec/SKILL.md`
