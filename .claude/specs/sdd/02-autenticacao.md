# SDD-02 — Autenticação e Autorização

## Objetivo

Dois fluxos de autenticação distintos:

| Público | Credenciais | Pré-requisito |
|---------|-------------|---------------|
| **Eleitor (aluno)** | CPF + data de nascimento | Estar na **lista importada** da eleição |
| **Mesa / Admin** | E-mail ou matrícula + senha | Conta `usuario` criada previamente |

O aluno **não cria conta** e **não define senha**. Ele só precisa constar na base de
eleitores elegíveis importada pela escola (SGE, planilha, etc.).

---

## Formato dos campos (eleitor)

CPF e data de nascimento são **somente números**, sem pontuação, barras ou máscaras.

| Campo | Formato | Dígitos | Exemplo | Significado |
|-------|---------|---------|---------|-------------|
| **CPF** | Numérico | 11 | `04576213268` | CPF com zeros à esquerda preservados |
| **Nascimento** | `DDMMYYYY` | 8 | `04071987` | 04/07/1987 |

### Normalização (backend)

```python
def normalize_cpf(raw: str) -> str:
    """Remove não-dígitos; exige exatamente 11 caracteres numéricos."""
    digits = re.sub(r"\D", "", raw)
    if len(digits) != 11 or not digits.isdigit():
        raise ValidationError("CPF deve conter 11 números")
    return digits

def parse_nascimento(raw: str) -> date:
    """Converte DDMMYYYY (8 dígitos) em date."""
    digits = re.sub(r"\D", "", raw)
    if len(digits) != 8 or not digits.isdigit():
        raise ValidationError("Nascimento deve conter 8 números (DDMMAAAA)")
    dia, mes, ano = int(digits[:2]), int(digits[2:4]), int(digits[4:8])
    return date(ano, mes, dia)  # levanta se data inválida
```

### Validação CPF

Após normalizar, validar **dígitos verificadores** (algoritmo oficial).
CPF inválido → 422 antes de consultar o banco.

### Frontend

- Inputs `type="text"` com `inputMode="numeric"` e `pattern="[0-9]*"`
- `maxLength`: 11 (CPF) e 8 (nascimento)
- **Rejeitar** letras e caracteres especiais no client (keydown/filter)
- Placeholders: `04576213268` e `04071987`
- **Sem** máscara visual (ponto, hífen, date picker)
- Exibir hint: *"Digite apenas números"*

---

## Modelo conceitual

```
┌─────────────────────────────────────────────────────────────┐
│  STAFF (usuario)          │  ELEITOR (eleitor)              │
│  ─────────────────        │  ──────────────────             │
│  Admin, Mesa              │  Aluno elegível à eleição       │
│  senha obrigatória        │  CPF + data nascimento          │
│  conta persistente        │  registro importado (whitelist) │
│  JWT papel ADMIN/MESA     │  JWT papel ELEITOR              │
└─────────────────────────────────────────────────────────────┘
```

---

## Modelo de dados

### Tabela `usuario` (somente staff)

| Coluna | Tipo | Notas |
|--------|------|-------|
| id | UUID PK | |
| email | VARCHAR UNIQUE | Login staff |
| matricula | VARCHAR UNIQUE NULL | Alternativa ao email |
| senha_hash | VARCHAR | bcrypt, cost 12 — **obrigatório** |
| nome | VARCHAR | |
| papel | ENUM | **ADMIN**, **MESA** (não ELEITOR) |
| ativo | BOOLEAN | default true |
| created_at | TIMESTAMPTZ | |

> Eleitores **não** ficam em `usuario`. Identidade de voto = registro em `eleitor`.

### Tabela `eleitor` (whitelist por eleição)

| Coluna | Tipo | Notas |
|--------|------|-------|
| id | UUID PK | |
| eleicao_id | FK eleicao | |
| cpf_hash | VARCHAR(64) | SHA-256 do CPF normalizado (11 dígitos) — busca sem expor CPF |
| cpf_criptografado | VARCHAR NULL | CPF criptografado (Fernet/AES) — exibição parcial na mesa |
| data_nascimento | DATE | Comparada no login |
| nome | VARCHAR | Nome completo |
| turma | VARCHAR | Ex: "3º A" |
| matricula | VARCHAR NULL | Opcional, referência interna da escola |
| ja_votou | BOOLEAN | default false |
| comprovante_hash | VARCHAR NULL | Após votar |
| ativo | BOOLEAN | default true — mesa pode desativar elegibilidade |
| created_at | TIMESTAMPTZ | |
| UNIQUE(eleicao_id, cpf_hash) | | Um CPF por eleição |

**Por que importar?** Sim — a lista importada é a **autorização** de quem pode votar.
Sem ela, qualquer pessoa poderia tentar combinações de CPF + data de nascimento.

---

## Fluxos de autenticação

### Fluxo A — Eleitor (CPF + data de nascimento)

```
Aluno → /votar (ou /login com aba "Sou eleitor")
     → informa CPF + data de nascimento
     → POST /api/v1/auth/eleitor
     → backend normaliza CPF, calcula cpf_hash, busca em eleitor
     → valida data_nascimento, eleicao.aberta, eleitor.ativo, !ja_votou
     → emite JWT { sub: eleitor_id, papel: ELEITOR, eleicao_id }
     → redirect /urna ou /comprovante
```

Request:
```json
{
  "cpf": "04576213268",
  "nascimento": "04071987"
}
```

| Campo | Tipo | Regra |
|-------|------|-------|
| `cpf` | string | 11 dígitos numéricos |
| `nascimento` | string | 8 dígitos `DDMMYYYY` |

Erros de formato → **422** (`CPF deve conter 11 números`, `Nascimento inválido`).
Credenciais válidas mas não encontradas → **401** (mensagem genérica).

Response 200:
```json
{
  "access_token": "...",
  "token_type": "bearer",
  "eleitor": {
    "id": "...",
    "nome": "Maria Silva",
    "primeiro_nome": "Maria",
    "turma": "3º A",
    "eleicao_id": "...",
    "ja_votou": false
  }
}
```

Erros:
- 401 — CPF/data não encontrados ou não conferem (mensagem genérica: "Dados não encontrados")
- 403 — eleitor inativo ou eleição fechada
- 409 — já votou (redirect comprovante)

> **Token eleitor:** access only, TTL curto (30 min). Refresh opcional na Fase 2.
> Não há "cadastro" — só validação contra a whitelist.

### Fluxo B — Staff (e-mail/matricula + senha)

```
Mesa/Admin → /login (aba "Acesso administrativo")
          → POST /api/v1/auth/staff
          → valida senha_hash em usuario
          → JWT { sub: usuario_id, papel: ADMIN|MESA }
          → redirect /mesa/* ou /admin/*
```

Request:
```json
{ "login": "mesa@escola.edu.br", "senha": "********" }
```

(`login` aceita email ou matricula)

---

## Importação de eleitores (obrigatória)

Admin importa **antes** de abrir a urna.

### CSV esperado

Colunas `cpf` e `nascimento` **somente números**, mesmo padrão da urna:

```csv
nome,cpf,nascimento,turma,matricula
Maria Silva,04576213268,15032008,3º A,2024001
João Santos,98765432100,22072008,3º B,2024002
```

| Coluna | Formato |
|--------|---------|
| `cpf` | 11 dígitos (`04576213268`) |
| `nascimento` | 8 dígitos `DDMMYYYY` (`15032008` = 15/03/2008) |

Import rejeita linhas com formato inválido e reporta na resposta `{ erros: [...] }`.
No banco, `data_nascimento` persiste como `DATE`; conversão ocorre na importação.

### Endpoint

`POST /api/v1/admin/eleitores/import` — papel ADMIN

- Valida formato numérico (CPF 11, nascimento 8 DDMMYYYY)
- Valida CPF (dígitos verificadores)
- Normaliza CPF → `cpf_hash`
- Criptografa CPF para armazenamento
- Upsert por `(eleicao_id, cpf_hash)`
- Retorna `{ importados: N, duplicados: M, erros: [...] }`

### Origem dos dados

Typicamente exportação do sistema da escola (SGE, TOTVS, planilha da secretaria).
**Não** é necessário que o aluno faça qualquer ação prévia — só existir na lista.

---

## Requisitos backend

### RB-01 — Login eleitor
`POST /api/v1/auth/eleitor` — público (com rate limit)

### RB-02 — Login staff
`POST /api/v1/auth/staff` — público (com rate limit)

### RB-03 — Dependency `get_current_eleitor`
- Para rotas `/votos`, `/urna`
- Valida JWT com `papel=ELEITOR` e `sub=eleitor_id`

### RB-04 — Dependency `get_current_usuario`
- Para rotas `/mesa/*`, `/admin/*`
- Valida JWT com `papel in (ADMIN, MESA)`

### RB-05 — Dependency `require_papel(*papeis)`
- Composable sobre `get_current_usuario`

### RB-06 — Rate limit login eleitor
- Máx. 5 tentativas por IP + cpf_hash em 15 min
- Mensagem genérica (não revelar se CPF existe)

### RB-07 — LGPD — CPF
- Nunca logar CPF em texto claro
- Resposta API nunca retorna CPF completo
- Mesa vê apenas `***.456.789-**` (máscara)

### RB-10 — Validação de formato eleitor
- CPF: exatamente 11 dígitos numéricos após normalização
- Nascimento: exatamente 8 dígitos `DDMMYYYY`, data calendário válida
- 422 para formato inválido; 401 genérico para credencial não encontrada

### RB-08 — Import eleitores
Ver seção Importação acima.

### RB-09 — Seed staff inicial
`backend/scripts/seed_admin.py` — admin + mesa com senha (dev).

---

## Requisitos frontend

### RF-01 — Página `/votar` (eleitor)
- Dois campos numéricos: CPF (11) + nascimento (8, DDMMYYYY)
- `inputMode="numeric"`, sem máscara, placeholders `04576213268` / `04071987`
- Hint: *"Digite apenas números"*
- Magic UI: `ShimmerButton`, título `AnimatedGradientText`
- Link discreto: "Acesso mesa/administrativo" → `/login`

### RF-02 — Página `/login` (staff)
- Formulário: e-mail ou matrícula + senha
- Link: "Sou eleitor, quero votar" → `/votar`

### RF-03 — Route guard
| Rota | Auth |
|------|------|
| `/votar`, `/urna`, `/comprovante` | JWT ELEITOR |
| `/mesa/*` | JWT MESA ou ADMIN |
| `/admin/*` | JWT ADMIN |

### RF-04 — Token eleitor
- `sessionStorage` — sessão curta da urna
- Limpar ao fechar aba ou logout

### RF-05 — Mensagens de erro
- Sempre genéricas para eleitor ("Verifique CPF e data de nascimento")
- Evitar "CPF não cadastrado" vs "data errada" (enumeração)

---

## Regras de negócio

| ID | Regra |
|----|-------|
| RN-A01 | Eleitor só vota se `eleicao.status = aberta` |
| RN-A02 | Eleitor deve existir na whitelist (`eleitor`) da eleição ativa |
| RN-A03 | CPF (11 dígitos) + nascimento (DDMMYYYY, 8 dígitos) substituem senha para eleitores |
| RN-A08 | CPF e nascimento aceitam **apenas números** — sem pontuação ou separadores |
| RN-A09 | Zeros à esquerda do CPF são significativos (`04576213268` ≠ `4576213268`) |
| RN-A04 | Staff sempre usa senha; nunca CPF+DOB |
| RN-A05 | Import obrigatório antes de abrir urna (mín. 1 eleitor) |
| RN-A06 | Um eleitor = um registro por eleição (mesmo CPF em outra eleição = novo registro) |
| RN-A07 | Após 5 tentativas falhas → bloqueio 15 min (IP + cpf_hash) |

---

## Critérios de aceite

| ID | Critério |
|----|----------|
| CA-A01 | Eleitor entra com `04576213268` + `04071987` e recebe JWT |
| CA-A07 | CPF com 10 dígitos ou nascimento com letras → 422 |
| CA-A02 | CPF fora da lista → 401 mensagem genérica |
| CA-A03 | Staff entra com senha; eleitor não acessa `/mesa` |
| CA-A04 | Import CSV cria 100+ eleitores |
| CA-A05 | CPF nunca aparece em logs ou response completo |
| CA-A06 | Eleitor fora da whitelist não consegue votar |

---

## Segurança — CPF + data de nascimento

| Risco | Mitigação |
|-------|-----------|
| Força bruta na data | Rate limit; DOB tem entropia limitada (~365×anos) |
| Vazamento de lista | CPF hash + criptografia; acesso admin only |
| Enumeração de CPF | Resposta genérica; timing constante |
| LGPD | Base legal: execução de processo eleitoral escolar; retenção limitada |

**Recomendação:** combinar import restrito + rate limit + urna aberta só no horário
da eleição (janela curta reduz janela de ataque).

---

## Arquivos a criar (Fase 1)

```
backend/app/core/security.py       — JWT, cpf_hash, normalize_cpf, parse_nascimento
backend/app/core/deps.py           — get_current_eleitor, get_current_usuario
backend/app/models/usuario.py      — só ADMIN/MESA
backend/app/models/eleitor.py      — whitelist com cpf_hash
backend/app/schemas/auth.py
backend/app/services/auth_service.py
backend/app/services/eleitor_import_service.py
backend/app/routes/auth.py
backend/app/routes/admin/eleitores.py

frontend/src/app/votar/page.tsx           — login eleitor
frontend/src/app/login/page.tsx             — login staff
frontend/src/components/auth/eleitor-login-form.tsx
frontend/src/components/auth/staff-login-form.tsx
frontend/src/context/auth-context.tsx
```

---

## Harness

Ver [HARNESS_AUTH.md](../HARNESS_AUTH.md)
