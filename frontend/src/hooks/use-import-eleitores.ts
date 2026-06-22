"use client";

import { useMutation } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { ImportResultado } from "@/types/api";

interface ImportEleitoresVariaveis {
  eleicaoId: string;
  arquivo: File;
}

export function useImportEleitores() {
  return useMutation({
    mutationFn: async ({ eleicaoId, arquivo }: ImportEleitoresVariaveis) => {
      const formData = new FormData();
      formData.append("arquivo", arquivo);
      return api.post<ImportResultado>(
        `/admin/eleitores/import/${eleicaoId}`,
        formData,
      );
    },
  });
}
