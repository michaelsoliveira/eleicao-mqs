---
description: Regras de sigilo e integridade da votação eleicao-mqs
globs: backend/**/*
alwaysApply: true
---

# Segurança — Votação

## Sigilo do voto

- Tabela `voto` **não** possui `eleitor_id`
- Apuração: apenas `COUNT(*) GROUP BY chapa_id`
- Nunca logar chapa escolhida junto com identificador do eleitor

## Integridade

- Um voto por eleitor por eleição (`eleitor.ja_votou`)
- Usar transação com `FOR UPDATE` ao registrar voto
- Voto irreversível após confirmação

## Auth

- Senhas com bcrypt; nunca retornar hash em API
- JWT em Authorization Bearer
