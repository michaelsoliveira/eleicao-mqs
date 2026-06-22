# HARNESS — Votação e Sigilo

Validações críticas da urna. Complementa [HARNESS.md](./HARNESS.md).

---

## Testes automatizados

```bash
cd backend && pytest tests/test_votos.py -v
```

### Casos obrigatórios

| Teste | Assert |
|-------|--------|
| `test_voto_por_numero` | 201 + comprovante_hash |
| `test_voto_por_nome_modo` | modo=NOME no registro |
| `test_voto_duplicado` | 409 |
| `test_urna_fechada` | 400 |
| `test_chapa_inativa` | 400 |
| `test_voto_sem_eleitor_id` | Coluna ausente no model |
| `test_apuracao_sem_join_eleitor` | Apuração só COUNT por chapa |

---

## Auditoria de sigilo (OBRIGATÓRIO)

```bash
# 1. Model voto não deve ter eleitor_id
rg "eleitor_id" backend/app/models/voto.py
# Esperado: nenhum match

# 2. Apuração não junta eleitor
rg "eleitor" backend/app/services/apuracao_service.py
# Esperado: nenhum match ou apenas comentário

# 3. Logs não registram escolha
rg -i "chapa_id.*eleitor|eleitor.*chapa" backend/app/
# Esperado: apenas voto_service em contexto de validação, não log
```

---

## Checklist manual — Urna

- [ ] Tab "Por número": digitar 12 → preview chapa → confirmar → comprovante
- [ ] Tab "Por nome": buscar "renovar" → selecionar → confirmar
- [ ] Segundo voto → mensagem "Você já votou"
- [ ] Confetti dispara uma vez (respeita reduced-motion)
- [ ] BorderBeam na chapa selecionada

---

## Checklist manual — Apuração

- [ ] `/mesa/apuracao` mostra NumberTicker
- [ ] Percentuais somam ~100%
- [ ] Atualiza após novo voto (polling)

---

## Após modificar votação

1. `pytest tests/test_votos.py`
2. Executar auditoria de sigilo (grep acima)
3. `tsc --noEmit` em `urna/`, `comprovante/`
