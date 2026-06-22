import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { setComprovanteHash } from "@/lib/comprovante";
import type { EleitorStatus, VotoCreate, VotoResponse } from "@/types/api";

export function eleitorStatusQueryKey(eleicaoId: string) {
  return ["eleitor-status", eleicaoId] as const;
}

/**
 * Status do eleitor autenticado para a eleição atual: se já votou, se pode
 * votar (urna aberta) e o hash do comprovante (quando já votou).
 */
export function useEleitorStatus(eleicaoId: string | null) {
  return useQuery({
    queryKey: eleitorStatusQueryKey(eleicaoId ?? ""),
    queryFn: () =>
      api.get<EleitorStatus>(`/eleitores/me?eleicao_id=${eleicaoId}`),
    enabled: !!eleicaoId,
  });
}

/**
 * Registra o voto do eleitor autenticado. Ao sucesso, guarda apenas o hash
 * do comprovante (nunca a chapa escolhida) para exibição em `/comprovante`.
 */
export function useRegistrarVoto(eleicaoId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VotoCreate) => api.post<VotoResponse>("/votos", payload),
    onSuccess: (resposta) => {
      setComprovanteHash(resposta.comprovante_hash);
      if (eleicaoId) {
        queryClient.invalidateQueries({ queryKey: eleitorStatusQueryKey(eleicaoId) });
      }
    },
  });
}
