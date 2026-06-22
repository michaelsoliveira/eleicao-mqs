/**
 * Converte caminhos relativos do backend (`/static/chapas/...`) em URL absoluta
 * usando a origem da API (ex.: https://mqs-api.amapadev.com.br).
 */
export function resolveStaticUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "";
  const origin = apiBase.replace(/\/api\/v1\/?$/, "");
  if (!origin) {
    return path.startsWith("/") ? path : `/${path}`;
  }

  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
