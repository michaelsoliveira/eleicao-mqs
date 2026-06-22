const COMPROVANTE_KEY = "eleicao-mqs:comprovante_hash";

function isBrowser() {
  return typeof window !== "undefined";
}

/**
 * Guarda o hash do comprovante de voto em sessionStorage para exibição
 * imediata na página `/comprovante`. Nunca guarda a chapa escolhida —
 * apenas o hash, que não permite identificar o voto.
 */
export function setComprovanteHash(hash: string | null): void {
  if (!isBrowser()) return;
  if (hash) {
    window.sessionStorage.setItem(COMPROVANTE_KEY, hash);
  } else {
    window.sessionStorage.removeItem(COMPROVANTE_KEY);
  }
}

export function getComprovanteHash(): string | null {
  if (!isBrowser()) return null;
  return window.sessionStorage.getItem(COMPROVANTE_KEY);
}
