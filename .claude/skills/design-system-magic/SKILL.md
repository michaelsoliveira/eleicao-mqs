---
name: design-system-magic
description: Aplica o design system light com Magic UI e cores de destaque na plataforma eleicao-mqs. Use ao criar ou revisar componentes UI, páginas frontend, ou quando o usuário mencionar Magic UI, tema light ou design system.
---

# Design System Magic UI

## Tokens

Ler e aplicar `.claude/specs/sdd/05-design-system-magic.md`.

Arquivo central: `frontend/src/styles/design-tokens.css`

## Componentes obrigatórios por contexto

| Contexto | Magic UI |
|----------|----------|
| Login / CTA principal | `ShimmerButton` |
| Título hero | `AnimatedGradientText` |
| Card chapa | `MagicCard` + `BorderBeam` quando selecionado |
| Apuração | `NumberTicker` |
| Pós-voto | `Confetti` (once, reduced-motion) |
| Preview mesa | `BentoGrid` |

## Wrappers

Criar em `frontend/src/components/magic/`, não importar Magic UI direto nas páginas.

## Cores de destaque

- Primária `#2563EB` — CTAs
- Accent `#7C3AED` — números de chapa
- `chapa.cor_destaque` — borda esquerda do card (validar contraste)

## Checklist rápido

- [ ] Fundo light (`--background`)
- [ ] Touch targets ≥ 48px na urna
- [ ] `prefers-reduced-motion` respeitado
- [ ] shadcn/ui para formulários e dialogs base
