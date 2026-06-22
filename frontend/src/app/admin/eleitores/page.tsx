"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toast } from "sonner";

import { RequirePapel } from "@/components/auth/require-papel";
import { ImportEleitoresForm } from "@/components/election/import-eleitores-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useDesativarEleitor,
  useEleitoresGestao,
} from "@/hooks/use-gestao-eleitores";
import { ApiError } from "@/lib/api";
import type { EleitorGestao } from "@/types/api";

function EleitoresGestaoTable({ eleicaoId }: { eleicaoId: string }) {
  const { data: eleitores, isLoading, isError } = useEleitoresGestao(eleicaoId);
  const desativarEleitor = useDesativarEleitor(eleicaoId);

  async function handleDesativar(eleitor: EleitorGestao) {
    try {
      await desativarEleitor.mutateAsync(eleitor.id);
      toast.success(`Eleitor ${eleitor.nome} desativado.`);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível desativar o eleitor.";
      toast.error(mensagem);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">Eleitores</CardTitle>
        <CardDescription>
          Lista de eleitores importados para esta eleição. O status
          &quot;já votou&quot; é apenas informativo e não revela a chapa
          escolhida.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <p className="text-sm text-muted-foreground">
            Carregando eleitores...
          </p>
        )}

        {isError && (
          <p role="alert" className="text-sm font-medium text-destructive">
            Não foi possível carregar os eleitores.
          </p>
        )}

        {!isLoading && !isError && (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Nome</th>
                  <th className="px-4 py-3 font-medium">Turma</th>
                  <th className="px-4 py-3 font-medium">Matrícula</th>
                  <th className="px-4 py-3 font-medium">Já votou</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {(eleitores ?? []).map((eleitor) => (
                  <tr key={eleitor.id} className="border-t border-border">
                    <td className="px-4 py-3">{eleitor.nome}</td>
                    <td className="px-4 py-3">{eleitor.turma ?? "—"}</td>
                    <td className="px-4 py-3">{eleitor.matricula ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={eleitor.ja_votou ? "default" : "outline"}>
                        {eleitor.ja_votou ? "Sim" : "Não"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={eleitor.ativo ? "default" : "secondary"}>
                        {eleitor.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        disabled={!eleitor.ativo || desativarEleitor.isPending}
                        onClick={() => handleDesativar(eleitor)}
                      >
                        Desativar
                      </Button>
                    </td>
                  </tr>
                ))}
                {(eleitores ?? []).length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-6 text-center text-muted-foreground"
                    >
                      Nenhum eleitor importado ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdminEleitoresInner() {
  const searchParams = useSearchParams();
  const eleicaoId = searchParams.get("eleicao_id");

  return (
    <RequirePapel papeis={["ADMIN"]}>
      <main className="mx-auto max-w-4xl flex-1 space-y-8 p-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight">
            Importar eleitores
          </h1>
          <p className="text-sm text-muted-foreground">
            Envie a lista de eleitores (whitelist) em CSV para uma eleição.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              Upload de CSV
            </CardTitle>
            <CardDescription>
              Apenas administradores podem importar eleitores.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ImportEleitoresForm />
          </CardContent>
        </Card>

        {eleicaoId ? (
          <EleitoresGestaoTable eleicaoId={eleicaoId} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Informe o parâmetro <code>eleicao_id</code> na URL para visualizar
            e gerenciar os eleitores desta eleição (ex.:{" "}
            <code>/admin/eleitores?eleicao_id=&lt;uuid&gt;</code>).
          </p>
        )}
      </main>
    </RequirePapel>
  );
}

export default function AdminEleitoresPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-muted-foreground">Carregando...</p>
        </div>
      }
    >
      <AdminEleitoresInner />
    </Suspense>
  );
}
