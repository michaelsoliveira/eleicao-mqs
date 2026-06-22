"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { EleitorGestao } from "@/types/api";

export function useEleitoresGestao(eleicaoId: string) {
  return useQuery({
    queryKey: ["eleitores-gestao", eleicaoId],
    queryFn: () =>
      api.get<EleitorGestao[]>(`/admin/eleitores?eleicao_id=${eleicaoId}`),
    enabled: !!eleicaoId,
  });
}

export function useDesativarEleitor(eleicaoId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api.patch<EleitorGestao>(`/admin/eleitores/${id}/desativar`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["eleitores-gestao", eleicaoId],
      });
    },
  });
}
