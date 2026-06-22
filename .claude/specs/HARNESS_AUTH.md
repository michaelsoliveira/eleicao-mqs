# HARNESS — Autenticação

Validações do módulo de auth (dual: eleitor CPF+DOB / staff senha). Complementa [HARNESS.md](./HARNESS.md).

---

## Testes automatizados

```bash
cd backend && pytest tests/test_auth.py -v
```

### Casos obrigatórios — Eleitor

| Teste | Assert |
|-------|--------|
| `test_eleitor_login_sucesso` | `04576213268` + `04071987` → 200 + JWT |
| `test_eleitor_cpf_formato_invalido` | 10 dígitos → 422 |
| `test_eleitor_nascimento_formato_invalido` | `0407198` (7 dígitos) → 422 |
| `test_eleitor_nascimento_data_invalida` | `32071987` → 422 |
| `test_eleitor_dob_errada` | 401 mensagem genérica (mesma msg que CPF inválido) |
| `test_eleitor_fora_whitelist` | 401 |
| `test_eleitor_ja_votou` | 409 ou redirect comprovante |
| `test_cpf_nao_vaza_response` | JSON sem CPF completo |

### Casos obrigatórios — Staff

| Teste | Assert |
|-------|--------|
| `test_staff_login_sucesso` | 200 + JWT ADMIN/MESA |
| `test_staff_senha_errada` | 401 |
| `test_eleitor_token_sem_acesso_mesa` | 403 em rota /mesa |

### Import

| Teste | Assert |
|-------|--------|
| `test_import_csv_eleitores` | N registros criados |
| `test_import_cpf_duplicado` | upsert ou skip com contagem |

---

## Checklist manual

- [ ] `/votar`: CPF `04576213268` + nascimento `04071987` → urna
- [ ] Input rejeita letras e caracteres especiais
- [ ] CPF 10 dígitos → erro de validação antes do submit
- [ ] CPF não importado → erro genérico
- [ ] `/login`: mesa com senha → `/mesa/chapas`
- [ ] Admin importa CSV com 10 eleitores antes de abrir urna

---

## Grep de segurança

```bash
# CPF em logs
rg "cpf" backend/app/ --glob '!*test*' | rg -v "cpf_hash|cpf_criptografado|normalize_cpf"

# Resposta não expõe CPF
rg '"cpf"' backend/app/schemas/
```

---

## Após modificar auth

1. `pytest tests/test_auth.py`
2. Testar rate limit (5 tentativas → bloqueio)
3. Verificar mensagens genéricas no frontend
