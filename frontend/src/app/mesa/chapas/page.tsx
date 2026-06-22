"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

import { RequirePapel } from "@/components/auth/require-papel";
import { ChapaCard } from "@/components/election/chapa-card";
import { ChapaFotoUpload } from "@/components/election/chapa-foto-upload";
import { ChapaForm } from "@/components/election/chapa-form";
import { ChapaModal } from "@/components/election/chapa-modal";
import { BentoGrid } from "@/components/magic";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useAtualizarChapa,
  useChapas,
  useCriarChapa,
  useDesativarChapa,
  useEnviarFotoChapa,
} from "@/hooks/use-chapas";
import { useEleicoes } from "@/hooks/use-eleicoes";
import { ApiError } from "@/lib/api";
import type { Chapa, ChapaCreate, Eleicao } from "@/types/api";

function selecionarEleicaoAtiva(eleicoes: Eleicao[]): Eleicao | null {
  const aberta = eleicoes.find((eleicao) => eleicao.status === "aberta");
  if (aberta) return aberta;
  const rascunhos = eleicoes
    .filter((eleicao) => eleicao.status === "rascunho")
    .sort((a, b) => b.ano - a.ano);
  return rascunhos[0] ?? null;
}

function ChapasContent({ eleicaoId }: { eleicaoId: string }) {
  const { data: chapas, isLoading, isError } = useChapas(eleicaoId);
  const criarChapa = useCriarChapa(eleicaoId);
  const atualizarChapa = useAtualizarChapa(eleicaoId);
  const desativarChapa = useDesativarChapa(eleicaoId);
  const enviarFotoChapa = useEnviarFotoChapa(eleicaoId);

  const [modalAberto, setModalAberto] = useState(false);
  const [chapaEditando, setChapaEditando] = useState<Chapa | null>(null);
  const [numeroEdicao, setNumeroEdicao] = useState("");

  async function handleCriarChapa(payload: ChapaCreate) {
    try {
      const chapaCriada = await criarChapa.mutateAsync(payload);
      toast.success("Chapa cadastrada com sucesso.");
      setModalAberto(false);
      return chapaCriada;
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível salvar a chapa.";
      toast.error(mensagem);
      throw error;
    }
  }

  async function handleSalvarNumero(chapa: Chapa) {
    const numero = Number(numeroEdicao);
    if (!Number.isInteger(numero) || numero < 1 || numero > 99) {
      toast.error("Informe um número entre 1 e 99.");
      return;
    }
    try {
      await atualizarChapa.mutateAsync({ id: chapa.id, payload: { numero } });
      toast.success("Número da chapa atualizado.");
      setChapaEditando(null);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível atualizar a chapa.";
      toast.error(mensagem);
    }
  }

  async function handleDesativar(chapa: Chapa) {
    try {
      await desativarChapa.mutateAsync(chapa.id);
      toast.success(`Chapa ${chapa.numero} desativada.`);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível desativar a chapa.";
      toast.error(mensagem);
    }
  }

  const chapasAtivas = (chapas ?? []).filter((chapa) => chapa.ativa);

  return (
    <main className="mx-auto max-w-6xl flex-1 p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight">Chapas</h1>
          <p className="text-sm text-muted-foreground">
            Cadastre e gerencie as chapas concorrentes desta eleição.
          </p>
        </div>
        <Button onClick={() => setModalAberto(true)}>Nova chapa</Button>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Carregando chapas...</p>
      )}

      {isError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          Não foi possível carregar as chapas.
        </p>
      )}

      {!isLoading && !isError && (
        <>
          <section className="mb-10 overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Número</th>
                  <th className="px-4 py-3 font-medium">Nome</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Foto</th>
                  <th className="px-4 py-3 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {(chapas ?? []).map((chapa) => (
                  <tr key={chapa.id} className="border-t border-border">
                    <td className="px-4 py-3 font-bold text-accent">
                      {chapaEditando?.id === chapa.id ? (
                        <Input
                          type="number"
                          min={1}
                          max={99}
                          value={numeroEdicao}
                          onChange={(event) => setNumeroEdicao(event.target.value)}
                          className="h-8 w-20"
                          aria-label="Editar número da chapa"
                        />
                      ) : (
                        chapa.numero
                      )}
                    </td>
                    <td className="px-4 py-3">{chapa.nome}</td>
                    <td className="px-4 py-3">
                      <Badge variant={chapa.ativa ? "default" : "outline"}>
                        {chapa.ativa ? "Ativa" : "Inativa"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <ChapaFotoUpload
                        chapa={chapa}
                        disabled={enviarFotoChapa.isPending}
                        onEnviar={(arquivo) =>
                          enviarFotoChapa.mutateAsync({ id: chapa.id, arquivo })
                        }
                      />
                    </td>
                    <td className="px-4 py-3">
                      {chapaEditando?.id === chapa.id ? (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleSalvarNumero(chapa)}
                            disabled={atualizarChapa.isPending}
                          >
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setChapaEditando(null)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setChapaEditando(chapa);
                              setNumeroEdicao(String(chapa.numero));
                            }}
                          >
                            Editar número
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            disabled={!chapa.ativa || desativarChapa.isPending}
                            onClick={() => handleDesativar(chapa)}
                          >
                            Desativar
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {(chapas ?? []).length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-muted-foreground"
                    >
                      Nenhuma chapa cadastrada ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          <section>
            <h2 className="mb-4 text-2xl font-semibold">Preview das chapas ativas</h2>
            {chapasAtivas.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma chapa ativa para exibir.
              </p>
            ) : (
              <BentoGrid>
                {chapasAtivas.map((chapa) => (
                  <ChapaCard key={chapa.id} chapa={chapa} />
                ))}
              </BentoGrid>
            )}
          </section>
        </>
      )}

      <ChapaModal
        open={modalAberto}
        title="Nova chapa"
        description="Preencha os dados da chapa e seus candidatos."
        onClose={() => setModalAberto(false)}
      >
        <ChapaForm
          eleicaoId={eleicaoId}
          onSubmit={handleCriarChapa}
          isSubmitting={criarChapa.isPending}
          onCancel={() => setModalAberto(false)}
          onEnviarFoto={(id, arquivo) =>
            enviarFotoChapa.mutateAsync({ id, arquivo })
          }
        />
      </ChapaModal>
    </main>
  );
}

function MesaChapasInner() {
  const searchParams = useSearchParams();
  const eleicaoIdParam = searchParams.get("eleicao_id");

  const { data: eleicoes, isLoading: carregandoEleicoes, isError: erroEleicoes } = useEleicoes();
  const eleicaoAtiva = eleicoes ? selecionarEleicaoAtiva(eleicoes) : null;
  const eleicaoId = eleicaoIdParam ?? eleicaoAtiva?.id ?? null;

  if (!eleicaoIdParam && carregandoEleicoes) {
    return (
      <RequirePapel papeis={["MESA", "ADMIN"]}>
        <main className="mx-auto max-w-2xl flex-1 p-6">
          <p className="text-sm text-muted-foreground">Carregando eleição...</p>
        </main>
      </RequirePapel>
    );
  }

  if (!eleicaoIdParam && erroEleicoes) {
    return (
      <RequirePapel papeis={["MESA", "ADMIN"]}>
        <main className="mx-auto max-w-2xl flex-1 p-6">
          <h1 className="text-4xl font-bold tracking-tight">Chapas</h1>
          <p role="alert" className="mt-4 text-sm font-medium text-destructive">
            Não foi possível carregar a eleição ativa.
          </p>
        </main>
      </RequirePapel>
    );
  }

  return (
    <RequirePapel papeis={["MESA", "ADMIN"]}>
      {eleicaoId ? (
        <ChapasContent eleicaoId={eleicaoId} />
      ) : (
        <main className="mx-auto max-w-2xl flex-1 p-6">
          <h1 className="text-4xl font-bold tracking-tight">Chapas</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Nenhuma eleição em rascunho ou aberta encontrada. Cadastre uma
            eleição em <code>/admin/eleicoes</code> para gerenciar chapas.
          </p>
        </main>
      )}
    </RequirePapel>
  );
}

export default function MesaChapasPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-muted-foreground">Carregando...</p>
        </div>
      }
    >
      <MesaChapasInner />
    </Suspense>
  );
}
