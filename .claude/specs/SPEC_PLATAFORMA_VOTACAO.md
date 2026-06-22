# SPEC — Plataforma de Votação Grêmio Estudantil

> **Spec executável** | Versão 1.1 | Status: **A implementar**
> **Relacionado:** SDDs em `sdd/`, `SKILL_PLATAFORMA_VOTACAO.md`, `HARNESS.md`

---

## Resumo

Plataforma web para eleição do grêmio estudantil com:
- Autenticação eleitor: **CPF (11 dígitos) + nascimento (DDMMYYYY, 8 dígitos)** — somente números
- Autenticação staff: **e-mail + senha** (admin e mesa)
- **Import CSV de eleitores** na fundação (whitelist por eleição)
- Cadastro de chapas pela mesa eleitoral
- Urna com voto por **número** ou por **nome**
- Apuração em tempo real
- UI light com Magic UI e cores de destaque

---

## Fase 1 — Fundação (backend + auth dual + import eleitores + scaffold frontend)

### Escopo
- Docker Compose (PostgreSQL + API)
- Models: `Usuario` (ADMIN/MESA), `Eleicao`, `Eleitor` (whitelist CPF+DOB)
- Auth dual: `POST /auth/eleitor` e `POST /auth/staff`
- **Import CSV de eleitores** (backend + UI admin)
- Frontend: `/votar` (eleitor), `/login` (staff), design system base

### Requisitos

| ID | Descrição |
|----|-----------|
| RB-01 a RB-10 | Ver [sdd/02-autenticacao.md](./sdd/02-autenticacao.md) |
| RF-01 a RF-05 | Ver [sdd/02-autenticacao.md](./sdd/02-autenticacao.md) |
| RB-F01 | `GET /api/v1/eleicoes/ativa` retorna eleição com status |
| RB-F02 | Seed script cria eleição demo + admin + mesa + eleitores na whitelist |
| RB-F03 | `POST /api/v1/admin/eleitores/import` — CSV `nome,cpf,nascimento,turma,matricula` (somente números) |
| RB-F04 | `GET /api/v1/admin/eleitores?eleicao_id=` — listagem paginada (ADMIN) |
| RF-F01 | Página `/admin/eleitores` com upload CSV e feedback (importados/duplicados/erros) |

### Critérios de aceite Fase 1

| ID | Critério |
|----|----------|
| CA-F01 | `docker compose up` sobe db + api — [x] config criada (docker-compose.yml + Dockerfile), não executado neste ambiente (sem docker daemon disponível) |
| CA-F02 | Staff entra em `/login` com e-mail + senha — [x] |
| CA-F03 | Eleitor importado entra em `/votar` com CPF `04576213268` + nascimento `04071987` — [x] (testado com seed equivalente em test_auth.py) |
| CA-F04 | CPF fora da whitelist → 401 mensagem genérica — [x] |
| CA-F05 | CPF com ≠11 dígitos ou nascimento inválido → 422 — [x] |
| CA-F06 | `/votar` e `/login` renderizam com tema light e ShimmerButton — [x] |
| CA-F07 | Admin importa CSV com 10+ eleitores via `/admin/eleitores` — [x] (endpoint + UI; testado com 2 registros em test_eleitor_import.py) |
| CA-F08 | `pytest tests/test_auth.py tests/test_eleitor_import.py` passa — [x] 13 testes passando |
| CA-F09 | `tsc --noEmit` passa no frontend — [x] |

---

## Fase 2 — Chapas (mesa eleitoral)

### Escopo
- CRUD chapas + candidatos
- UI mesa `/mesa/chapas`
- Preview MagicCard

### Requisitos

| ID | Descrição |
|----|-----------|
| RB-C01 a RB-C04 | Ver [sdd/03-cadastro-chapas.md](./sdd/03-cadastro-chapas.md) |
| RF-C01 a RF-C03 | Ver [sdd/03-cadastro-chapas.md](./sdd/03-cadastro-chapas.md) |

### Critérios de aceite Fase 2

| ID | Critério |
|----|----------|
| CA-F10 | Mesa cria 3 chapas com números distintos — [x] testado (criação + número único) |
| CA-F11 | Duplicata número → 409 — [x] |
| CA-F12 | BentoGrid preview na mesa — [x] componente criado em `mesa/chapas/page.tsx` |
| CA-F13 | `pytest tests/test_chapas.py` passa — [x] 7 testes passando |

---

## Fase 3 — Urna e votação

### Escopo
- Urna completa (número + nome)
- Sigilo do voto
- Comprovante
- Abrir/fechar eleição (mesa)

### Requisitos

| ID | Descrição |
|----|-----------|
| RB-V01 a RB-V03 | Ver [sdd/04-votacao.md](./sdd/04-votacao.md) |
| RF-V01 a RF-V05 | Ver [sdd/04-votacao.md](./sdd/04-votacao.md) |
| RB-F05 | `PATCH /eleicoes/{id}/abrir` e `/fechar` — MESA |

### Critérios de aceite Fase 3

| ID | Critério |
|----|----------|
| CA-F14 | Eleitor vota por número — [x] |
| CA-F15 | Eleitor vota por nome — [x] |
| CA-F16 | Segundo voto → 409 — [x] |
| CA-F17 | Confetti + comprovante após voto — [x] componente Confetti criado, redirect para /comprovante após votar |
| CA-F18 | `pytest tests/test_votos.py` passa — [x] 7 testes passando (27 no total) |
| CA-F19 | Grep: nenhuma query apuração usa eleitor_id em voto — [x] auditoria de sigilo limpa (model voto sem eleitor_id, apuracao_service sem referência a eleitor) |

---

## Fase 4 — Apuração e gestão de eleição

### Escopo
- Painel apuração com NumberTicker
- Admin: CRUD eleição (criar, editar status)
- Listagem/gestão de eleitores (ativar/desativar, reimport parcial)
- Resultado público (opcional)

### Requisitos

| ID | Descrição |
|----|-----------|
| RB-A01 | `GET /apuracao/{id}` com percentuais |
| RB-A02 | `PATCH /admin/eleitores/{id}/desativar` — remove elegibilidade sem apagar histórico |
| RB-A03 | `POST /admin/eleicoes` e `PUT /admin/eleicoes/{id}` — CRUD eleição |
| RF-A01 | Página `/mesa/apuracao` com gráfico de barras |
| RF-A02 | Página `/admin/eleicoes` — configurar eleição ativa |

> Import CSV permanece em Fase 1 (`RB-F03`). Fase 4 adiciona gestão e apuração.

### Critérios de aceite Fase 4

| ID | Critério |
|----|----------|
| CA-F20 | Apuração atualiza em tempo real (polling 5s) — [x] `/mesa/apuracao` com `useApuracao` (refetchInterval 5000ms) |
| CA-F21 | Admin cria nova eleição e define qual está ativa — [x] `/admin/eleicoes` cria, edita (`PUT /eleicoes/{id}`), abre e fecha eleições |
| CA-F22 | Build frontend produção sem erros — [x] `npm run build` gera 13 páginas estáticas sem erros |

---

## Fase 5 — Modo Terminal

### Escopo
- Modo de votação presencial em massa, sem login individual do eleitor, opt-in por eleição
- Sessão de terminal aberta por staff (ADMIN/MESA); voto sem identidade de aluno
- Grid de chapas com imagem e destaque visual de seleção; retorno automático ao fim do voto
- Upload de imagem de chapa (multipart)

Ver regras completas em `.claude/specs/sdd/04-votacao.md` (seção "Modo Terminal", RB-T0x/RN-T0x/RF-T0x/CA-T0x).

### Requisitos

| ID | Descrição |
|----|-----------|
| RB-T01 | `eleicao.modo_terminal_habilitado` (toggle por eleição, admin) |
| RB-T02 | `POST /eleicoes/{id}/terminal/abrir` — emite token de escopo `TERMINAL` |
| RB-T03 | `GET /terminal/chapas`, `POST /terminal/votos` — autenticados pelo token `TERMINAL` |
| RB-T04 | `POST /chapas/{id}/foto` — upload multipart de imagem da chapa |
| RF-T01 | `/terminal` — abertura de sessão (login staff isolado da sessão global) |
| RF-T02 | `/terminal/votar` — grid de chapas com seleção destacada + voto + retorno automático |

### Critérios de aceite Fase 5

| ID | Critério |
|----|----------|
| CA-F23 | Admin habilita/desabilita modo terminal por eleição — [x] switch em `/admin/eleicoes` |
| CA-F24 | Staff abre sessão de terminal e recebe token dedicado, sem afetar sua sessão global — [x] `abrir-terminal-form.tsx` + `terminal-auth.ts` isolados de `auth-context` |
| CA-F25 | Aluno vota no terminal sem login individual e sem hash de comprovante — [x] `POST /terminal/votos` retorna `VotoTerminalResponse` sem hash |
| CA-F26 | Voto via terminal nunca grava `eleitor_id` — [x] coberto por `test_terminal.py` |
| CA-F27 | Kill-switch: desligar o toggle com sessão aberta bloqueia novos votos — [x] revalidado em `registrar_voto_terminal` |
| CA-F28 | Upload de imagem de chapa funcional, exibida no grid do terminal — [x] `POST /chapas/{id}/foto` + `foto_url` no `ChapaCard` |
| CA-F29 | Backend: 50 testes passando (35 prévios + 15 novos), sem regressão — [x] `pytest -q` |
| CA-F30 | Frontend: lint e typecheck sem erros — [x] `npm run lint` / `npx tsc --noEmit` |

---

## Ordem de implementação

```
Fase 1 → Fase 2 → Fase 3 → Fase 4
```

Não iniciar Fase N+1 sem todos `CA-Fxx` da fase N marcados.

**Dependência crítica Fase 1:** import de eleitores antes de testar login do eleitor (CA-F03).

---

## Dados de teste (dev)

### Staff (conta `usuario`)

| Login | Senha | Papel |
|-------|-------|-------|
| admin@escola.edu.br | admin123 | ADMIN |
| mesa@escola.edu.br | mesa123 | MESA |

### Eleitores (whitelist `eleitor` — import ou seed)

| CPF | Nascimento (DDMMYYYY) | Nome |
|-----|----------------------|------|
| 04576213268 | 04071987 | Maria Silva |
| 98765432100 | 22072008 | João Santos |

Formato na urna e no CSV: **somente números**, sem pontos ou barras.
Eleitores **não** têm senha — entram com CPF + nascimento.

---

## Validação final

Executar `/validar-entrega` ou manualmente:

```bash
cd backend && ruff check app/ && pytest tests/ -v
cd frontend && npx tsc --noEmit && npm run build
```

Ver [HARNESS.md](./HARNESS.md)
