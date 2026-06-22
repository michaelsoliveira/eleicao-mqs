"use client";

import { useCallback, useState } from "react";

import { RequireTerminal } from "@/components/auth/require-terminal";
import { ChapaGridTerminal } from "@/components/election/chapa-grid-terminal";
import { VotoTerminalSucesso } from "@/components/election/voto-terminal-sucesso";
import { useChapasTerminal, useRegistrarVotoTerminal } from "@/hooks/use-terminal";
import { ApiError } from "@/lib/api";
import { getEleicaoIdFromTerminalToken } from "@/lib/terminal-auth";
import type { Chapa } from "@/types/api";

type EstadoTerminal = "grid" | "sucesso";

function TerminalVotarContent() {
  const eleicaoId = getEleicaoIdFromTerminalToken();
  const { data: chapas, isLoading, isError, refetch } = useChapasTerminal(eleicaoId);
  const registrarVoto = useRegistrarVotoTerminal();
  const [estado, setEstado] = useState<EstadoTerminal>("grid");
  const [erro, setErro] = useState<string | null>(null);

  const handleVotar = useCallback(
    async (chapa: Chapa) => {
      setErro(null);
      try {
        await registrarVoto.mutateAsync({ chapa_id: chapa.id });
        setEstado("sucesso");
      } catch (error) {
        setErro(
          error instanceof ApiError
            ? error.message
            : "Não foi possível registrar o voto. Tente novamente.",
        );
      }
    },
    [registrarVoto],
  );

  const handleFinalizar = useCallback(() => {
    setEstado("grid");
    refetch();
  }, [refetch]);

  if (estado === "sucesso") {
    return <VotoTerminalSucesso onFinalizar={handleFinalizar} />;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-1 flex-col gap-6 p-6">
      <div className="space-y-1 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Vote na sua chapa</h1>
        <p className="text-sm text-muted-foreground">
          Toque em uma chapa para selecioná-la e depois confirme seu voto.
        </p>
      </div>

      {isLoading && (
        <p className="text-center text-sm text-muted-foreground">
          Carregando chapas...
        </p>
      )}

      {isError && (
        <p role="alert" className="text-center text-sm font-medium text-destructive">
          Não foi possível carregar as chapas.
        </p>
      )}

      {erro && (
        <p role="alert" className="text-center text-sm font-medium text-destructive">
          {erro}
        </p>
      )}

      {!isLoading && !isError && (
        <ChapaGridTerminal
          chapas={chapas ?? []}
          isSubmitting={registrarVoto.isPending}
          onVotar={handleVotar}
        />
      )}
    </main>
  );
}

export default function TerminalVotarPage() {
  return (
    <RequireTerminal>
      <TerminalVotarContent />
    </RequireTerminal>
  );
}
