"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { Chapa, ChapaCreate, ChapaUpdate } from "@/types/api";

export function chapasQueryKey(eleicaoId: string) {
  return ["chapas", eleicaoId] as const;
}

export function useChapas(eleicaoId: string) {
  return useQuery({
    queryKey: chapasQueryKey(eleicaoId),
    queryFn: () => api.get<Chapa[]>(`/chapas?eleicao_id=${eleicaoId}`),
    enabled: !!eleicaoId,
  });
}

export function useCriarChapa(eleicaoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ChapaCreate) => api.post<Chapa>("/chapas", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chapasQueryKey(eleicaoId) });
    },
  });
}

export function useAtualizarChapa(eleicaoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ChapaUpdate }) =>
      api.put<Chapa>(`/chapas/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chapasQueryKey(eleicaoId) });
    },
  });
}

export function useDesativarChapa(eleicaoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      api.patch<Chapa>(`/chapas/${id}/desativar`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chapasQueryKey(eleicaoId) });
    },
  });
}

/**
 * Envia a foto de uma chapa (multipart/form-data, campo `arquivo` —
 * ver `backend/app/routes/chapas.py`). Só pode ser chamado após a chapa
 * já existir.
 */
export function useEnviarFotoChapa(eleicaoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, arquivo }: { id: string; arquivo: File }) => {
      const formData = new FormData();
      formData.append("arquivo", arquivo);
      return api.post<Chapa>(`/chapas/${id}/foto`, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chapasQueryKey(eleicaoId) });
    },
  });
}
