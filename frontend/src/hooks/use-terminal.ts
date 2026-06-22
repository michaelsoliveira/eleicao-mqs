"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { getTerminalToken, setTerminalToken } from "@/lib/terminal-auth";
import type {
  Chapa,
  TerminalAbrirResponse,
  VotoTerminalCreate,
  VotoTerminalResponse,
} from "@/types/api";

export function chapasTerminalQueryKey(eleicaoId: string) {
  return ["terminal-chapas", eleicaoId] as const;
}

/**
 * Abre o "Modo Terminal" para uma eleição: usa o token de staff (ADMIN/MESA)
 * autenticado para emitir um token de terminal (papel TERMINAL, sem `sub`),
 * persistido em armazenamento isolado (`lib/terminal-auth.ts`).
 */
export function useAbrirTerminal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      eleicaoId,
      staffAccessToken,
    }: {
      eleicaoId: string;
      staffAccessToken: string;
    }) =>
      api.post<TerminalAbrirResponse>(
        `/eleicoes/${eleicaoId}/terminal/abrir`,
        undefined,
        { headers: { Authorization: `Bearer ${staffAccessToken}` } },
      ),
    onSuccess: (resposta) => {
      setTerminalToken(resposta.access_token);
      queryClient.invalidateQueries({
        queryKey: chapasTerminalQueryKey(resposta.eleicao_id),
      });
    },
  });
}

/**
 * Lista as chapas ativas da eleição do terminal aberto, autenticando com o
 * token de terminal (não o token de staff/eleitor global).
 */
export function useChapasTerminal(eleicaoId: string | null) {
  const token = getTerminalToken();

  return useQuery({
    queryKey: chapasTerminalQueryKey(eleicaoId ?? ""),
    queryFn: () =>
      api.get<Chapa[]>("/terminal/chapas", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    enabled: !!eleicaoId && !!token,
  });
}

/**
 * Registra o voto no Modo Terminal. A resposta não traz hash de comprovante
 * (votação anônima compartilhada) — apenas uma mensagem de confirmação.
 */
export function useRegistrarVotoTerminal() {
  return useMutation({
    mutationFn: (payload: VotoTerminalCreate) => {
      const token = getTerminalToken();
      return api.post<VotoTerminalResponse>("/terminal/votos", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
  });
}
