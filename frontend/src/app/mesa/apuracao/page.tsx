"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { RequirePapel } from "@/components/auth/require-papel";
import { MagicCard, NumberTicker } from "@/components/magic";
import { Button } from "@/components/ui/button";
import { useApuracao } from "@/hooks/use-apuracao";
import { useEleicoes } from "@/hooks/use-eleicoes";
import { cn } from "@/lib/utils";
import type { ApuracaoChapa } from "@/types/api";

const STATUS_LABEL: Record<string, string> = {
  rascunho: "Rascunho",
  aberta: "Aberta",
  fechada: "Fechada",
};

function ChapaApuracaoCard({
  chapa,
  lider,
}: {
  chapa: ApuracaoChapa;
  lider: boolean;
}) {
  return (
    <MagicCard
      className={cn(
        "border-l-4",
        lider
          ? "border-l-primary bg-primary/10"
          : "border-l-border",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-accent">
              {chapa.numero}
            </span>
            <h3 className="text-lg font-semibold leading-tight">
              {chapa.nome}
            </h3>
          </div>
          <p className="text-sm text-muted-foreground">
            <NumberTicker value={chapa.votos} /> votos · {chapa.percentual.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            lider ? "bg-primary" : "bg-accent",
          )}
          style={{ width: `${Math.min(chapa.percentual, 100)}%` }}
        />
      </div>
    </MagicCard>
  );
}

function ApuracaoContent({ eleicaoId }: { eleicaoId: string }) {
  const { data: apuracao, isLoading, isError } = useApuracao(eleicaoId);

  const chapasOrdenadas = [...(apuracao?.chapas ?? [])].sort(
    (a, b) => b.votos - a.votos,
  );
  const liderId = chapasOrdenadas[0]?.chapa_id;

  return (
    <main className="mx-auto max-w-6xl flex-1 p-6">
      <div className="mb-6 space-y-1">
        <h1 className="text-4xl font-bold tracking-tight">Apuração</h1>
        <p className="text-sm text-muted-foreground">
          Resultados atualizados automaticamente a cada novo voto registrado.
        </p>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Carregando apuração...</p>
      )}

      {isError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          Não foi possível carregar a apuração.
        </p>
      )}

      {apuracao && (
        <>
          <section className="mb-8 rounded-lg border border-border bg-card p-6">
            <p className="text-sm text-muted-foreground">Total de votos</p>
            <NumberTicker
              value={apuracao.total_votos}
              className="text-5xl font-black tabular-nums text-primary"
            />
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            {chapasOrdenadas.map((chapa) => (
              <ChapaApuracaoCard
                key={chapa.chapa_id}
                chapa={chapa}
                lider={chapa.chapa_id === liderId && chapa.votos > 0}
              />
            ))}
            {chapasOrdenadas.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nenhum voto registrado ainda.
              </p>
            )}
          </section>
        </>
      )}
    </main>
  );
}

function SelecionarEleicao() {
  const { data: eleicoes, isLoading, isError } = useEleicoes();

  return (
    <main className="mx-auto max-w-2xl flex-1 p-6">
      <h1 className="text-4xl font-bold tracking-tight">Apuração</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Selecione a eleição para visualizar a apuração.
      </p>

      {isLoading && (
        <p className="mt-4 text-sm text-muted-foreground">Carregando eleições...</p>
      )}

      {isError && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive">
          Não foi possível carregar as eleições.
        </p>
      )}

      {!isLoading && !isError && (eleicoes ?? []).length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">
          Nenhuma eleição cadastrada ainda.
        </p>
      )}

      <ul className="mt-6 space-y-2">
        {(eleicoes ?? []).map((eleicao) => (
          <li key={eleicao.id}>
            <Button
              asChild
              variant="outline"
              className="h-auto w-full justify-between py-3"
            >
              <Link href={`/mesa/apuracao?eleicao_id=${eleicao.id}`}>
                <span>
                  {eleicao.nome} ({eleicao.ano})
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {STATUS_LABEL[eleicao.status] ?? eleicao.status}
                </span>
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </main>
  );
}

function MesaApuracaoInner() {
  const searchParams = useSearchParams();
  const eleicaoId = searchParams.get("eleicao_id");

  return (
    <RequirePapel papeis={["MESA", "ADMIN"]}>
      {eleicaoId ? <ApuracaoContent eleicaoId={eleicaoId} /> : <SelecionarEleicao />}
    </RequirePapel>
  );
}

export default function MesaApuracaoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-muted-foreground">Carregando...</p>
        </div>
      }
    >
      <MesaApuracaoInner />
    </Suspense>
  );
}
