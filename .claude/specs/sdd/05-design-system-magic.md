# SDD-05 — Design System (Magic UI + Light Theme)

## Objetivo

Definir tokens visuais, componentes e padrões de interface para a plataforma,
usando **tema light** como padrão com **cores de destaque** para hierarquia e engajamento.
Componentes animados via **Magic UI** (magicui.design) sobre base **shadcn/ui**.

---

## Princípios

1. **Light first** — fundo claro, alto contraste para leitura em salas de aula e auditório
2. **Destaques intencionais** — cor primária e accent apenas em CTAs, números de chapa e confirmações
3. **Acessibilidade** — WCAG 2.1 AA mínimo; animações respeitam `prefers-reduced-motion`
4. **Consistência** — tokens CSS centralizados; chapas podem ter `cor_destaque` própria dentro dos limites

---

## Tokens de cor (light)

Arquivo: `frontend/src/styles/design-tokens.css`

```css
:root {
  /* Superfícies */
  --background: 0 0% 99%;           /* #FCFCFC */
  --foreground: 222 47% 11%;        /* #0F172A */
  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;
  --muted: 210 40% 96%;             /* #F1F5F9 */
  --muted-foreground: 215 16% 47%;

  /* Primária — destaque principal (voto, ações) */
  --primary: 221 83% 53%;           /* #2563EB — azul vibrante */
  --primary-foreground: 0 0% 100%;

  /* Accent — destaque secundário (números, badges) */
  --accent: 262 83% 58%;            /* #7C3AED — violeta */
  --accent-foreground: 0 0% 100%;

  /* Semânticas */
  --success: 142 71% 45%;           /* #22C55E */
  --warning: 38 92% 50%;            /* #F59E0B */
  --destructive: 0 84% 60%;         /* #EF4444 */

  /* Bordas e inputs */
  --border: 214 32% 91%;
  --input: 214 32% 91%;
  --ring: 221 83% 53%;

  --radius: 0.75rem;
}
```

### Cores de destaque por contexto

| Uso | Token / classe | Exemplo |
|-----|----------------|---------|
| Botão principal (Confirmar voto) | `bg-primary` + `ShimmerButton` | Urna |
| Número da chapa | `text-accent font-bold text-4xl` | Card preview |
| Título hero login | `AnimatedGradientText` primary→accent | `/login` |
| Chapa card borda | `border-l-4` com `chapa.cor_destaque` ou `--primary` | Listagem |
| Apuração líder | `bg-primary/10 border-primary` | Mesa apuração |
| Sucesso pós-voto | `text-success` + `Confetti` | Comprovante |

---

## Tipografia

| Elemento | Classe Tailwind | Uso |
|----------|-----------------|-----|
| Display | `text-4xl font-bold tracking-tight` | Títulos de página |
| Heading | `text-2xl font-semibold` | Seções |
| Body | `text-base text-foreground` | Texto corrido |
| Caption | `text-sm text-muted-foreground` | Hints, slogans |
| Número chapa | `text-5xl font-black tabular-nums text-accent` | Input urna |

Fonte: **Inter** (Google Fonts) — `next/font/google`

---

## Componentes Magic UI (obrigatórios)

Instalar via CLI Magic UI ou copiar de magicui.design:

| Componente | Onde usar |
|------------|-----------|
| `ShimmerButton` | Login, Confirmar voto |
| `AnimatedGradientText` | Título "Eleição Grêmio MQS" |
| `BentoGrid` | Preview chapas na mesa |
| `TextReveal` | Destaque nome chapa na busca |
| `Confetti` | Após voto confirmado (once) |
| `NumberTicker` | Apuração — contagem animada |
| `MagicCard` | Card de chapa com hover glow |
| `BorderBeam` | Card da chapa selecionada na urna |

Wrappers em `frontend/src/components/magic/` — reexportam Magic UI com tokens do projeto.

---

## Layout

### Shell autenticado

```
┌──────────────────────────────────────────┐
│ Header: logo · Eleição 2026 · user menu  │  bg-card border-b
├──────────────────────────────────────────┤
│                                          │
│              {children}                  │  bg-background
│                                          │
└──────────────────────────────────────────┘
```

- Header fixo, altura 56px
- Conteúdo max-width `max-w-2xl` na urna (foco)
- Mesa/admin: `max-w-6xl`

### Urna — layout mobile-first

- Padding generoso (`p-6`)
- Botões min-height 48px (touch target)
- Tabs grandes no topo

---

## Componentes shadcn/ui base

Instalar: `button`, `input`, `card`, `dialog`, `tabs`, `command`, `badge`, `table`, `form`, `toast`

Tema configurado em `tailwind.config.ts` mapeando tokens CSS acima.

---

## Estados visuais

| Estado | Tratamento |
|--------|------------|
| Loading | `Skeleton` + spinner primary |
| Erro | Toast destructive + mensagem clara |
| Vazio | Ilustração leve + CTA |
| Desabilitado | `opacity-50 cursor-not-allowed` |
| Selecionado (chapa) | `BorderBeam` + `ring-2 ring-primary` |

---

## `cor_destaque` da chapa

- Mesa define cor opcional no cadastro
- Validar contraste mínimo 4.5:1 contra `--card`
- Fallback: `--primary` se inválida ou ausente
- Usar apenas em borda esquerda e badge — não em texto longo

---

## Dark mode

**Fora do escopo MVP.** Estrutura preparada com `class` strategy no Tailwind para Fase futura.

---

## Checklist design review

- [ ] Fundo light (`--background`) em todas as páginas
- [ ] CTA principal usa `ShimmerButton` ou `Button` variant default (primary)
- [ ] Números de chapa usam accent
- [ ] Animações desligam com `prefers-reduced-motion`
- [ ] Chapas usam `MagicCard` na urna
- [ ] Formulários com labels visíveis e focus ring

---

## Arquivos a criar

```
frontend/src/styles/design-tokens.css
frontend/src/styles/globals.css
frontend/tailwind.config.ts
frontend/components.json          — shadcn config
frontend/src/components/magic/
  shimmer-button.tsx
  animated-gradient-text.tsx
  magic-card.tsx
  border-beam.tsx
  number-ticker.tsx
  index.ts
frontend/src/components/layout/
  app-header.tsx
  app-shell.tsx
```

---

## Referência

- Magic UI: https://magicui.design
- shadcn/ui: https://ui.shadcn.com
