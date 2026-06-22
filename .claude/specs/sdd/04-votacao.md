# SDD-04 — Votação (Urna Eletrônica)

## Objetivo

Interface de votação que permite ao eleitor escolher uma chapa **digitando o número**
ou **selecionando pelo nome**, com confirmação, registro sigiloso e comprovante.

---

## Modos de votação

### Modo 1 — Por número

```
┌─────────────────────────────────────┐
│  Digite o número da chapa: [ 12 ]   │
│  ┌─────────────────────────────┐    │
│  │  Preview: Chapa 12 — Renovar │    │
│  │  "Juntos pela escola"        │    │
│  └─────────────────────────────┘    │
│         [ Confirmar voto ]          │
└─────────────────────────────────────┘
```

- Input numérico (teclado virtual opcional em tablets)
- Debounce 300ms → busca chapa por `numero` na lista carregada
- Preview antes de confirmar

### Modo 2 — Por nome

```
┌─────────────────────────────────────┐
│  Buscar chapa: [ renovar____ ]      │
│  ┌─ Renovar (12)                    │
│  ├─ União Jovem (7)                 │
│  └─ Futuro (3)                      │
│         [ Confirmar voto ]          │
└─────────────────────────────────────┘
```

- Campo de busca com filtro client-side (ou server Fase 2)
- Lista filtrada com highlight do termo (Magic UI `TextReveal`)
- Seleção única → mesmo fluxo de confirmação

### Alternância de modo

- Tabs ou toggle: **"Por número"** | **"Por nome"**
- Estado preservado ao trocar (não perde seleção se mesma chapa)

---

## API

### RB-V01 — Registrar voto
`POST /api/v1/votos`

Request:
```json
{
  "eleicao_id": "uuid",
  "chapa_id": "uuid",
  "modo": "numero"
}
```

`modo`: `"numero"` | `"nome"` (auditoria estatística, não identifica eleitor)

Response 201:
```json
{
  "comprovante_hash": "a1b2c3...",
  "votado_em": "2026-06-20T14:30:00Z"
}
```

Erros:
- 409 — eleitor já votou
- 400 — urna fechada ou chapa inativa
- 404 — chapa não encontrada

### RB-V02 — Verificar status do eleitor
`GET /api/v1/eleitores/me?eleicao_id=`

```json
{
  "ja_votou": false,
  "comprovante_hash": null,
  "pode_votar": true
}
```

### RB-V03 — Apuração
`GET /api/v1/apuracao/{eleicao_id}` — MESA, ADMIN

```json
{
  "eleicao_id": "...",
  "total_votos": 342,
  "chapas": [
    { "chapa_id": "...", "numero": 12, "nome": "Renovar", "votos": 156, "percentual": 45.6 },
    { "chapa_id": "...", "numero": 7, "nome": "União", "votos": 98, "percentual": 28.7 }
  ],
  "atualizado_em": "..."
}
```

**Query de apuração — proibido JOIN com eleitor:**
```sql
SELECT chapa_id, COUNT(*) AS votos
FROM voto
WHERE eleicao_id = :id
GROUP BY chapa_id;
```

---

## Modelo `voto`

| Coluna | Tipo | Notas |
|--------|------|-------|
| id | UUID PK | |
| eleicao_id | FK | |
| chapa_id | FK | |
| modo | ENUM | NUMERO, NOME |
| criado_em | TIMESTAMPTZ | |

**Sem `eleitor_id`** — sigilo garantido por design.

---

## Requisitos frontend

### RF-V01 — Página `/urna`
- Verifica `pode_votar` antes de renderizar
- Tabs número/nome
- Modal de confirmação: "Confirma voto na chapa X?"
- Magic UI: `Confetti` após voto confirmado (sutil, acessível)

### RF-V02 — Teclado numérico
- Componente `NumeroInput` grande, acessível (aria-label)
- Enter confirma se preview válido

### RF-V03 — Busca por nome
- `Command` (shadcn) + filtro
- Mínimo 2 caracteres para filtrar

### RF-V04 — Comprovante `/comprovante`
- Exibe hash truncado + QR code (opcional Fase 2)
- Mensagem: "Seu voto foi registrado. Guarde este comprovante."

### RF-V05 — Estados de eleição
- `rascunho` → mensagem "Eleição ainda não iniciada"
- `fechada` → redirect para resultado público (Fase 3)

---

## Fluxo transacional (service)

```python
# voto_service.registrar_voto(db, eleitor, payload)
# 1. SELECT eleitor FOR UPDATE (lock)
# 2. IF eleitor.ja_votou: raise Conflict
# 3. Validar eleicao.aberta e chapa.ativa
# 4. INSERT voto (sem eleitor_id)
# 5. UPDATE eleitor SET ja_votou=True, comprovante_hash=hash(...)
# 6. COMMIT
```

---

## Regras de negócio

| ID | Regra |
|----|-------|
| RN-V01 | Um voto por eleitor por eleição |
| RN-V02 | Voto irreversível após confirmação |
| RN-V03 | Chapa deve estar ativa no momento do voto |
| RN-V04 | Urna só aceita votos com `eleicao.status = aberta` |
| RN-V05 | `comprovante_hash = SHA256(eleitor_id + eleicao_id + timestamp + secret)` |

---

## Critérios de aceite

| ID | Critério |
|----|----------|
| CA-V01 | Eleitor vota por número com preview e confirmação |
| CA-V02 | Eleitor vota por nome com busca e confirmação |
| CA-V03 | Segundo voto retorna 409 |
| CA-V04 | Apuração não expõe identidade do eleitor |
| CA-V05 | Comprovante exibido após voto bem-sucedido |

---

## Modo Terminal

Modo adicional, opt-in por eleição, para votação presencial em massa sem login individual do eleitor. A mesa abre uma sessão no dispositivo físico; alunos votam um a um direto na tela de escolha de chapa.

### Regras de negócio

| ID | Regra |
|----|-------|
| RB-T01 | Modo terminal é habilitado/desabilitado por eleição via `eleicao.modo_terminal_habilitado` (default `false`), configurável pelo admin |
| RB-T02 | Sessão de terminal é aberta por usuário ADMIN ou MESA autenticado, via `POST /eleicoes/{id}/terminal/abrir`, e retorna um token de escopo `TERMINAL` (sem identidade de aluno) |
| RB-T03 | Voto via terminal usa `POST /terminal/votos`, autenticado pelo token `TERMINAL`, sem qualquer claim de eleitor |

### Regras de negócio (segurança e integridade)

| ID | Regra |
|----|-------|
| RN-T01 | Voto via terminal nunca tem `eleitor_id` — reforça RN-V (sigilo do voto) |
| RN-T02 | Não há controle digital de duplicidade de voto nesse modo — controle de "um voto por aluno" é 100% operacional/manual da mesa (fila supervisionada), fora do escopo do software |
| RN-T03 | Token de terminal é escopado a uma única eleição (claim `eleicao_id`); não pode ser usado para votar em outra eleição |
| RN-T04 | `modo_terminal_habilitado` é revalidado a cada voto (kill-switch) — se o admin desligar o toggle no meio da votação, novos votos via terminal são rejeitados mesmo com sessão já aberta |
| RN-T05 | Irreversibilidade do voto permanece (RN-V02 inalterada) — o retorno à tela de chapas após o voto é apenas reset de UI para o próximo aluno, nunca edição de voto já persistido |
| RN-T06 | Resposta de voto via terminal não contém hash de comprovante (não há identidade de eleitor para vincular) |

### Requisitos funcionais

| ID | Requisito |
|----|-----------|
| RF-T01 | Tela `/terminal` permite login de staff (ADMIN/MESA) e abertura da sessão, sem afetar a sessão global de staff no mesmo navegador |
| RF-T02 | Tela `/terminal/votar` exibe grid com todas as chapas ativas (com imagem, se cadastrada); clique seleciona com destaque visual claro; botão "Votar" habilita só com seleção |
| RF-T03 | Após confirmação do voto, exibe tela de sucesso simples (sem hash) por alguns segundos e retorna automaticamente ao grid, resetado, para o próximo aluno |
| RF-T04 | Tela do terminal nunca exibe contagem de votos por chapa (sigilo de tendência em tempo real) |

### Critérios de aceite

| ID | Critério |
|----|----------|
| CA-T01 | Admin habilita/desabilita modo terminal por eleição |
| CA-T02 | Staff abre sessão de terminal e recebe token de escopo dedicado |
| CA-T03 | Aluno vota no terminal sem login individual e sem hash de comprovante exposto |
| CA-T04 | Voto via terminal nunca grava `eleitor_id` no banco |
| CA-T05 | Desligar o toggle durante a sessão aberta bloqueia novos votos via terminal |
| CA-T06 | Tela de votação do terminal retorna automaticamente ao grid após o sucesso |

---

## Arquivos a criar

```
backend/app/models/voto.py
backend/app/schemas/voto.py
backend/app/services/voto_service.py
backend/app/services/apuracao_service.py
backend/app/routes/votos.py
backend/app/routes/apuracao.py

frontend/src/app/urna/page.tsx
frontend/src/app/comprovante/page.tsx
frontend/src/components/election/urna-tabs.tsx
frontend/src/components/election/numero-input.tsx
frontend/src/components/election/nome-busca.tsx
frontend/src/components/election/confirmar-voto-dialog.tsx
frontend/src/hooks/use-votar.ts
```

---

## Harness

Ver [HARNESS_VOTACAO.md](../HARNESS_VOTACAO.md)
