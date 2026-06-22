---
description: Padrões Next.js, Magic UI e TanStack Query para frontend eleicao-mqs
globs: frontend/**/*
alwaysApply: false
---

# Frontend — Eleição MQS

- TanStack Query para dados do servidor (não useEffect+fetch)
- Tema light: tokens em `src/styles/design-tokens.css`
- Magic UI via `components/magic/`, não import direto nas páginas
- Urna: mobile-first, touch targets ≥ 48px
- `"use client"` só quando necessário

Cores de destaque:
- Primary `#2563EB` — CTAs
- Accent `#7C3AED` — números de chapa
