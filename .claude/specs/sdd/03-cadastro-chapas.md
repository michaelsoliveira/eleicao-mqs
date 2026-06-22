# SDD-03 — Cadastro de Chapas

## Objetivo

Permitir que a mesa eleitoral cadastre, edite e desative chapas concorrentes,
cada uma com número único, nome, slogan, foto opcional e lista de candidatos.

---

## Modelo de dados

### Tabela `chapa`

| Coluna | Tipo | Notas |
|--------|------|-------|
| id | UUID PK | |
| eleicao_id | FK eleicao | |
| numero | INTEGER | Único por eleição, 1–99 |
| nome | VARCHAR(120) | Nome da chapa (ex: "Renovar") |
| slogan | VARCHAR(200) | Frase de campanha |
| cor_destaque | VARCHAR(7) | Hex opcional (#RRGGBB) para card na urna |
| foto_url | VARCHAR NULL | URL ou path MinIO/local |
| ativa | BOOLEAN | default true; inativa não aparece na urna |
| created_at | TIMESTAMPTZ | |
| UNIQUE(eleicao_id, numero) | | |
| UNIQUE(eleicao_id, nome) | | Case-insensitive |

### Tabela `candidato`

| Coluna | Tipo | Notas |
|--------|------|-------|
| id | UUID PK | |
| chapa_id | FK chapa | CASCADE delete |
| nome | VARCHAR(120) | |
| cargo | ENUM | PRESIDENTE, VICE, SECRETARIO, TESOUREIRO, etc. |
| ordem | INTEGER | Ordem de exibição |

---

## Requisitos backend

### RB-C01 — Listar chapas (urna)
`GET /api/v1/chapas?eleicao_id={id}`

- ELEITOR: retorna apenas chapas `ativa=true`, ordenadas por `numero`
- Campos públicos: id, numero, nome, slogan, cor_destaque, foto_url, candidatos[]
- **Não** expor dados internos (created_at de mesa)

### RB-C02 — Criar chapa
`POST /api/v1/chapas` — papel MESA ou ADMIN

```json
{
  "eleicao_id": "...",
  "numero": 12,
  "nome": "Renovar",
  "slogan": "Juntos pela escola",
  "cor_destaque": "#2563EB",
  "candidatos": [
    { "nome": "Maria Silva", "cargo": "PRESIDENTE", "ordem": 1 },
    { "nome": "João Santos", "cargo": "VICE", "ordem": 2 }
  ]
}
```

Validações:
- `numero` entre 1 e 99
- Pelo menos 1 candidato com cargo PRESIDENTE
- Eleição em status `rascunho` ou `aberta` (não editar se `fechada`)

### RB-C03 — Atualizar chapa
`PUT /api/v1/chapas/{id}` — MESA, ADMIN

- Não permitir alterar `numero` se já existem votos para a chapa (RN-C03)

### RB-C04 — Desativar chapa
`PATCH /api/v1/chapas/{id}/desativar` — soft delete via `ativa=false`

### RB-C05 — Upload foto (opcional Fase 2)
`POST /api/v1/chapas/{id}/foto` — multipart, max 2MB, jpg/png

---

## Requisitos frontend

### RF-C01 — Listagem mesa `/mesa/chapas`
- Tabela com número, nome, status (ativa/inativa), ações
- Botão "Nova chapa" → drawer/modal
- Magic UI: `BentoGrid` para preview de cards na urna

### RF-C02 — Formulário de chapa
- Campos: número, nome, slogan, cor (color picker com presets do design system)
- Lista dinâmica de candidatos (adicionar/remover)
- Validação Zod no client

### RF-C03 — Preview urna
- Card da chapa com `cor_destaque` como borda/accent
- Componente `ChapaCard` reutilizado na urna

### RF-C04 — Busca por nome (preparação urna)
- Endpoint já retorna lista; frontend filtra localmente ou
- `GET /chapas?eleicao_id=&q=nome` para autocomplete (Fase 2)

---

## Regras de negócio

| ID | Regra |
|----|-------|
| RN-C01 | Número de chapa único por eleição |
| RN-C02 | Nome de chapa único por eleição (case-insensitive) |
| RN-C03 | Chapa com votos registrados: só pode desativar, não mudar número |
| RN-C04 | Mínimo 1 chapa ativa para abrir urna |
| RN-C05 | Máximo 30 chapas por eleição |

---

## Critérios de aceite

| ID | Critério |
|----|----------|
| CA-C01 | Mesa cria chapa com número e candidatos |
| CA-C02 | Duplicata de número retorna 409 |
| CA-C03 | Chapa inativa não listada para eleitor na urna |
| CA-C04 | Preview visual usa cor_destaque do design system |

---

## Arquivos a criar

```
backend/app/models/chapa.py
backend/app/models/candidato.py
backend/app/schemas/chapa.py
backend/app/services/chapa_service.py
backend/app/routes/chapas.py

frontend/src/app/mesa/chapas/page.tsx
frontend/src/components/election/chapa-form.tsx
frontend/src/components/election/chapa-card.tsx
frontend/src/hooks/use-chapas.ts
```

---

## Harness

Ver [HARNESS_CHAPAS.md](../HARNESS_CHAPAS.md)
