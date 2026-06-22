import type { Papel } from "@/types/api";

const ACCESS_TOKEN_KEY = "eleicao-mqs:access_token";
const PAPEL_KEY = "eleicao-mqs:papel";

function isBrowser() {
  return typeof window !== "undefined";
}

export function getAccessToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string | null): void {
  if (!isBrowser()) return;
  if (token) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  }
}

export function getPapel(): Papel | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(PAPEL_KEY) as Papel | null;
}

export function setPapel(papel: Papel | null): void {
  if (!isBrowser()) return;
  if (papel) {
    window.localStorage.setItem(PAPEL_KEY, papel);
  } else {
    window.localStorage.removeItem(PAPEL_KEY);
  }
}

export function clearSession(): void {
  setAccessToken(null);
  setPapel(null);
}

/**
 * Decodifica o payload de um JWT (sem verificar assinatura) para ler claims
 * não sensíveis no client, como `eleicao_id`. O backend já valida a
 * assinatura em toda requisição autenticada — aqui só leitura local.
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
 * Lê o claim `eleicao_id` do JWT do eleitor armazenado, usado pelas chamadas
 * de urna/comprovante (chapas, eleitores/me, votos).
 */
export function getEleicaoIdFromToken(): string | null {
  const token = getAccessToken();
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  const eleicaoId = payload?.["eleicao_id"];
  return typeof eleicaoId === "string" ? eleicaoId : null;
}
