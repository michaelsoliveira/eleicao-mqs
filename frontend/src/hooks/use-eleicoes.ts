"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { Eleicao, EleicaoCreate, EleicaoUpdate } from "@/types/api";

const ELEICOES_KEY = ["eleicoes"];

export function useEleicoes() {
  return useQuery({
    queryKey: ELEICOES_KEY,
    queryFn: () => api.get<Eleicao[]>("/eleicoes"),
  });
}

export function useCriarEleicao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EleicaoCreate) =>
      api.post<Eleicao>("/eleicoes", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ELEICOES_KEY });
    },
  });
}

export function useAtualizarEleicao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EleicaoUpdate }) =>
      api.put<Eleicao>(`/eleicoes/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ELEICOES_KEY });
    },
  });
}

export function useAbrirEleicao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch<Eleicao>(`/eleicoes/${id}/abrir`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ELEICOES_KEY });
    },
  });
}

export function useFecharEleicao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch<Eleicao>(`/eleicoes/${id}/fechar`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ELEICOES_KEY });
    },
  });
}
