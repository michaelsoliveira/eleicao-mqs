const TERMINAL_TOKEN_KEY = "eleicao-mqs:terminal_token";

function isBrowser() {
  return typeof window !== "undefined";
}

/**
 * Sessão ISOLADA do "Modo Terminal" de votação. Não reutiliza as chaves de
 * `lib/auth.ts` (sessão global de staff/eleitor) — abrir um terminal não
 * pode sobrescrever o login ADMIN/MESA que está conduzindo a urna.
 */
export function getTerminalToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(TERMINAL_TOKEN_KEY);
}

export function setTerminalToken(token: string | null): void {
  if (!isBrowser()) return;
  if (token) {
    window.localStorage.setItem(TERMINAL_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TERMINAL_TOKEN_KEY);
  }
}

export function clearTerminalSession(): void {
  setTerminalToken(null);
}

/**
 * Decodifica o payload de um JWT (sem verificar assinatura) para ler claims
 * não sensíveis no client. O backend já valida a assinatura em toda
 * requisição autenticada — aqui só leitura local.
 */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = isBrowser()
      ? window.atob(base64)
      : Buffer.from(base64, "base64").toString("utf-8");
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Lê o claim `eleicao_id` do JWT de terminal armazenado. O token de
 * terminal não possui claim `sub` (não é um usuário, é um modo de votação).
 */
export function getEleicaoIdFromTerminalToken(): string | null {
  const token = getTerminalToken();
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  const eleicaoId = payload?.["eleicao_id"];
  return typeof eleicaoId === "string" ? eleicaoId : null;
}
