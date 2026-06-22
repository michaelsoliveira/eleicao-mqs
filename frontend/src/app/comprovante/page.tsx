"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { RequirePapel } from "@/components/auth/require-papel";
import { useEleitorStatus } from "@/hooks/use-votar";
import { getComprovanteHash, setComprovanteHash } from "@/lib/comprovante";
import { getEleicaoIdFromToken } from "@/lib/auth";

/**
 * Trunca o hash do comprovante mostrando apenas os primeiros e últimos
 * caracteres, suficiente para conferência visual sem expor o valor todo.
 */
function truncarHash(hash: string): string {
  if (hash.length <= 16) return hash;
  return `${hash.slice(0, 8)}…${hash.slice(-8)}`;
}

function ComprovanteContent({ eleicaoId }: { eleicaoId: string | null }) {
  const router = useRouter();
  const [hashLocal, setHashLocal] = useState<string | null>(null);

  useEffect(() => {
    setHashLocal(getComprovanteHash());
  }, []);

  const precisaBuscarStatus = hashLocal === null;
  const { data: status, isLoading, isError } = useEleitorStatus(
    precisaBuscarStatus ? eleicaoId : null,
  );

  useEffect(() => {
    if (!precisaBuscarStatus) return;
    if (status && !status.ja_votou) {
      router.replace("/votar");
    }
    if (status?.ja_votou && status.comprovante_hash) {
      setComprovanteHash(status.comprovante_hash);
      setHashLocal(status.comprovante_hash);
    }
  }, [precisaBuscarStatus, status, router]);

  if (hashLocal) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6 text-center">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight text-success">
            Voto registrado
          </h1>
          <p className="text-base text-foreground">
            Seu voto foi registrado. Guarde este comprovante.
          </p>
          <p
            className="break-all rounded-lg border border-border bg-muted px-4 py-3 font-mono text-sm tracking-wide"
            aria-label="Hash do comprovante de voto"
          >
            {truncarHash(hashLocal)}
          </p>
          <p className="text-xs text-muted-foreground">
            Este comprovante não identifica em qual chapa você votou — o
            voto é secreto.
          </p>
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6">
        <p className="text-sm text-muted-foreground">Verificando comprovante...</p>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6">
        <p role="alert" className="text-sm font-medium text-destructive">
          Não foi possível verificar seu comprovante. Tente novamente.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-1 items-center justify-center p-6">
      <p className="text-sm text-muted-foreground">Redirecionando...</p>
    </main>
  );
}

export default function ComprovantePage() {
  const [eleicaoId, setEleicaoId] = useState<string | null>(null);

  useEffect(() => {
    setEleicaoId(getEleicaoIdFromToken());
  }, []);

  return (
    <RequirePapel papeis={["ELEITOR"]}>
      <ComprovanteContent eleicaoId={eleicaoId} />
    </RequirePapel>
  );
}
