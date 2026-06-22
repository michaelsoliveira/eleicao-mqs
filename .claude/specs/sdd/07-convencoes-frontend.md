# SDD-07 — Convenções Frontend

## Estrutura de pastas

```
frontend/
  src/
    app/
      layout.tsx
      page.tsx              — redirect /login ou dashboard
      login/page.tsx
      urna/page.tsx
      comprovante/page.tsx
      mesa/
        layout.tsx
        chapas/page.tsx
        apuracao/page.tsx
      admin/
        layout.tsx
        eleicoes/page.tsx
        eleitores/page.tsx
    components/
      ui/                   — shadcn (não editar manualmente se possível)
      magic/                — wrappers Magic UI
      election/             — domínio eleição
      auth/
      layout/
    lib/
      api.ts                — fetch wrapper com auth
      auth.ts
      utils.ts              — cn()
    hooks/
      use-chapas.ts
      use-votar.ts
      use-apuracao.ts
      use-eleicao-ativa.ts
    context/
      auth-context.tsx
    types/
      api.ts
    styles/
      design-tokens.css
      globals.css
  public/
  tailwind.config.ts
  next.config.ts
  package.json
```

## Padrões

### Data fetching
```typescript
// hooks/use-chapas.ts
export function useChapas(eleicaoId: string) {
  return useQuery({
    queryKey: ["chapas", eleicaoId],
    queryFn: () => api.get<Chapa[]>(`/chapas?eleicao_id=${eleicaoId}`),
    enabled: !!eleicaoId,
  });
}
```

### API client
```typescript
// lib/api.ts
const base = process.env.NEXT_PUBLIC_API_URL;

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAccessToken();
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...init?.headers,
    },
  });
  if (!res.ok) throw new ApiError(res.status, await res.json());
  return res.json();
}
```

### Componentes
- Server Components por padrão; `"use client"` só quando necessário (hooks, eventos)
- Props tipadas com `interface`
- Estilos: Tailwind + `cn()` de `lib/utils`

### Formulários

- react-hook-form + zod
- Mensagens de erro em português

### Input numérico (CPF / nascimento)

Componente `NumericInput` em `components/auth/`:

```typescript
// zod schema login eleitor
const eleitorLoginSchema = z.object({
  cpf: z.string().regex(/^\d{11}$/, "CPF deve conter 11 números"),
  nascimento: z.string().regex(/^\d{8}$/, "Nascimento: 8 números (DDMMAAAA)"),
});
```

- Filtrar não-dígitos no `onChange`
- `maxLength` 11 e 8
- Placeholders: `04576213268`, `04071987`
- Sem máscara visual

### Magic UI
- Importar de `@/components/magic`, nunca direto de magicui em páginas
- Cada wrapper aplica tokens do design system

## package.json (dependências principais)

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@tanstack/react-query": "^5.62.0",
    "react-hook-form": "^7.54.0",
    "@hookform/resolvers": "^3.9.0",
    "zod": "^3.24.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.6.0",
    "lucide-react": "^0.468.0",
    "framer-motion": "^11.15.0"
  }
}
```

## Rotas protegidas

Middleware em `src/middleware.ts` ou layout guards:
- Verificar token em cookie/header
- Redirect `/login` se não autenticado
- Verificar papel para segmentos `/mesa`, `/admin`

## Acessibilidade

- `aria-label` em inputs da urna
- Focus trap em dialogs de confirmação
- `prefers-reduced-motion` em animações Magic UI
