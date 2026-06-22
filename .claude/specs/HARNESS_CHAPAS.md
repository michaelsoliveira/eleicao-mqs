# HARNESS — Cadastro de Chapas

Validações do módulo de chapas. Complementa [HARNESS.md](./HARNESS.md).

---

## Testes automatizados

```bash
cd backend && pytest tests/test_chapas.py -v
```

### Casos obrigatórios

| Teste | Assert |
|-------|--------|
| `test_criar_chapa_mesa` | 201 + numero + candidatos |
| `test_numero_duplicado` | 409 |
| `test_nome_duplicado` | 409 (case insensitive) |
| `test_eleitor_lista_somente_ativas` | Chapas inativas ausentes |
| `test_criar_sem_presidente` | 422 |
| `test_editar_numero_com_votos` | 409 ou 400 |
| `test_desativar_chapa` | ativa=false, ausente na urna |

---

## Checklist manual

- [ ] Mesa cria chapa número 12 "Renovar" com 2 candidatos
- [ ] Preview BentoGrid mostra cards com cor_destaque
- [ ] Eleitor na urna vê apenas chapas ativas
- [ ] Formulário valida número 1–99

---

## Grep

```bash
# Numero único enforced no service
rg "UNIQUE|numero_duplicado|ConflictError" backend/app/services/chapa_service.py
```

---

## Após modificar chapas

1. `pytest tests/test_chapas.py`
2. `tsc --noEmit` (componentes chapa-form, chapa-card)
3. Verificar `ChapaCard` usa tokens do design system
