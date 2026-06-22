"use client";

import { useState, type FormEvent } from "react";

import { ShimmerButton } from "@/components/magic";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useImportEleitores } from "@/hooks/use-import-eleitores";
import { ApiError } from "@/lib/api";
import type { ImportResultado } from "@/types/api";

export function ImportEleitoresForm() {
  const [eleicaoId, setEleicaoId] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [resultado, setResultado] = useState<ImportResultado | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { mutate, isPending } = useImportEleitores();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setResultado(null);

    if (!arquivo) {
      setErro("Selecione um arquivo CSV.");
      return;
    }
    if (!eleicaoId) {
      setErro("Informe o ID da eleição.");
      return;
    }

    mutate(
      { eleicaoId, arquivo },
      {
        onSuccess: (data) => setResultado(data),
        onError: (error) => {
          if (error instanceof ApiError) {
            setErro(error.message);
          } else {
            setErro("Não foi possível importar o arquivo.");
          }
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="eleicaoId">ID da eleição</Label>
        <Input
          id="eleicaoId"
          placeholder="UUID da eleição"
          value={eleicaoId}
          onChange={(event) => setEleicaoId(event.target.value)}
          className="min-h-12 text-base"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="arquivo">Arquivo CSV de eleitores</Label>
        <Input
          id="arquivo"
          type="file"
          accept=".csv,text/csv"
          onChange={(event) => setArquivo(event.target.files?.[0] ?? null)}
          className="min-h-12 text-base"
        />
        <p className="text-sm text-muted-foreground">
          Formato: nome,cpf,nascimento,turma,matricula
        </p>
      </div>

      {erro && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {erro}
        </p>
      )}

      {resultado && (
        <div className="rounded-lg border border-success/30 bg-success/10 p-4 text-sm">
          <p className="font-medium text-success">Importação concluída</p>
          <p className="text-foreground">
            Criados: {resultado.criados} · Ignorados: {resultado.ignorados} ·
            Total: {resultado.total}
          </p>
        </div>
      )}

      <ShimmerButton type="submit" disabled={isPending} className="w-full">
        {isPending ? "Importando..." : "Importar eleitores"}
      </ShimmerButton>
    </form>
  );
}
