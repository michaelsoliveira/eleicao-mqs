---
name: sdd-votacao
description: Guia implementação do módulo de votação com sigilo, urna por número e por nome. Use ao trabalhar em urna, votos, comprovante ou apuração no projeto eleicao-mqs.
---

# SDD — Módulo de Votação

## Documento fonte

`.claude/specs/sdd/04-votacao.md`

## Sigilo (não negociável)

```
voto: eleicao_id, chapa_id, modo, criado_em
SEM eleitor_id
eleitor.ja_votou + comprovante_hash
```

## Fluxo transacional

1. `SELECT eleitor FOR UPDATE`
2. Validar `!ja_votou`, eleição aberta, chapa ativa
3. INSERT voto
4. UPDATE eleitor
5. COMMIT

## UI — dois modos

- **Número:** input → preview → confirmar
- **Nome:** busca Command → selecionar → confirmar

Tabs em `urna-tabs.tsx`.

## Harness

Após qualquer mudança, executar `.claude/specs/HARNESS_VOTACAO.md` (inclui grep de sigilo).

## Erros esperados

- 409: já votou
- 400: urna fechada / chapa inativa
