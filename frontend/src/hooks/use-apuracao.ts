"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ApuracaoResponse } from "@/types/api";

/**
 * Apuração de votos da eleição. Faz polling a cada 5s para refletir
 * novos votos registrados na urna (sem expor identidade do eleitor).
 */
export function useApuracao(eleicaoId: string) {
  return useQuery({
    queryKey: ["apuracao", eleicaoId],
    queryFn: () => api.get<ApuracaoResponse>(`/apuracao/${eleicaoId}`),
    enabled: !!eleicaoId,
    refetchInterval: 5000,
  });
}
