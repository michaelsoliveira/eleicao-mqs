"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { UsuarioStaff, UsuarioStaffCreate } from "@/types/api";

export const usuariosQueryKey = ["admin", "usuarios"] as const;

export function useUsuariosStaff() {
  return useQuery({
    queryKey: usuariosQueryKey,
    queryFn: () => api.get<UsuarioStaff[]>("/admin/usuarios"),
  });
}

export function useCriarUsuarioStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UsuarioStaffCreate) =>
      api.post<UsuarioStaff>("/admin/usuarios", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usuariosQueryKey });
    },
  });
}

export function useDesativarUsuarioStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      api.patch<UsuarioStaff>(`/admin/usuarios/${id}/desativar`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usuariosQueryKey });
    },
  });
}
