"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { RequirePapel } from "@/components/auth/require-papel";
import { ConfirmarVotoDialog } from "@/components/election/confirmar-voto-dialog";
import { UrnaTabs } from "@/components/election/urna-tabs";
import { Confetti } from "@/components/magic";
import { useEleitorStatus, useRegistrarVoto } from "@/hooks/use-votar";
import { useChapas } from "@/hooks/use-chapas";
import { ApiError } from "@/lib/api";
import { getEleicaoIdFromToken } from "@/lib/auth";
import type { Chapa, ModoVoto } from "@/types/api";

function UrnaContent({ eleicaoId }: { eleicaoId: string }) {
  const router = useRouter();
  const { data: chapas, isLoading: isLoadingChapas, isError: isErrorChapas } =
    useChapas(eleicaoId);
  const {
    data: status,
    isLoading: isLoadingStatus,
    isError: isErrorStatus,
  } = useEleitorStatus(eleicaoId);
  const registrarVoto = useRegistrarVoto(eleicaoId);

  const [chapaSelecionada, setChapaSelecionada] = useState<Chapa | null>(null);
  const [modoSelecionado, setModoSelecionado] = useState<ModoVoto>("NUMERO");
  const [dialogAberto, setDialogAberto] = useState(false);
  const [confettiAtivo, setConfettiAtivo] = useState(false);

  useEffect(() => {
    if (status?.ja_votou) {
      router.replace("/comprovante");
    }
  }, [status, router]);

  function handleChapaSelecionada(chapa: Chapa | null, modo: "numero" | "nome") {
    setChapaSelecionada(chapa);
    setModoSelecionado(modo === "numero" ? "NUMERO" : "NOME");
  }

  function handleConfirmarAbrir() {
    if (chapaSelecionada) {
      setDialogAberto(true);
    }
  }

  async function handleConfirmarVoto() {
    if (!chapaSelecionada) return;
    try {
      await registrarVoto.mutateAsync({
        eleicao_id: eleicaoId,
        chapa_id: chapaSelecionada.id,
        modo: modoSelecionado,
      });
      setDialogAberto(false);
      setConfettiAtivo(true);
      router.push("/comprovante");
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível registrar o voto. Tente novamente.";
      toast.error(mensagem);
    }
  }

  if (isLoadingStatus || isLoadingChapas) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6">
        <p className="text-sm text-muted-foreground">Carregando urna...</p>
      </main>
    );
  }

  if (isErrorStatus || isErrorChapas) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6">
        <p role="alert" className="text-sm font-medium text-destructive">
          Não foi possível carregar a urna. Tente novamente mais tarde.
        </p>
      </main>
    );
  }

  if (status && !status.pode_votar && !status.ja_votou) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Eleição ainda não iniciada</h1>
          <p className="text-sm text-muted-foreground">
            A urna está fechada neste momento. Aguarde a abertura pela mesa
            eleitoral para registrar seu voto.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl flex-1 p-6">
      <Confetti fire={confettiAtivo} />
      <div className="mb-6 space-y-1 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Urna de votação</h1>
        <p className="text-sm text-muted-foreground">
          Escolha a chapa por número ou pelo nome e confirme seu voto.
        </p>
      </div>

      <UrnaTabs
        chapas={chapas ?? []}
        onChapaSelecionada={handleChapaSelecionada}
        onConfirmar={handleConfirmarAbrir}
      />

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={handleConfirmarAbrir}
          disabled={!chapaSelecionada}
          className="min-h-12 w-full rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Votar
        </button>
      </div>

      <ConfirmarVotoDialog
        chapa={chapaSelecionada}
        open={dialogAberto}
        isSubmitting={registrarVoto.isPending}
        onOpenChange={setDialogAberto}
        onConfirmar={handleConfirmarVoto}
      />
    </main>
  );
}

export default function UrnaPage() {
  const [eleicaoId, setEleicaoId] = useState<string | null>(null);

  useEffect(() => {
    setEleicaoId(getEleicaoIdFromToken());
  }, []);

  return (
    <RequirePapel papeis={["ELEITOR"]}>
      {eleicaoId ? (
        <UrnaContent eleicaoId={eleicaoId} />
      ) : (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6">
          <p className="text-sm text-muted-foreground">Carregando urna...</p>
        </main>
      )}
    </RequirePapel>
  );
}
