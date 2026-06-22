"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { RequirePapel } from "@/components/auth/require-papel";
import { ShimmerButton } from "@/components/magic";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  useAbrirEleicao,
  useAtualizarEleicao,
  useCriarEleicao,
  useEleicoes,
  useFecharEleicao,
} from "@/hooks/use-eleicoes";
import { ApiError } from "@/lib/api";
import type { Eleicao, StatusEleicao } from "@/types/api";

const eleicaoFormSchema = z.object({
  ano: z
    .number({ message: "Informe o ano da eleição" })
    .int("Ano deve ser inteiro")
    .min(2000, "Ano inválido")
    .max(2100, "Ano inválido"),
  nome: z.string().min(1, "Nome da eleição é obrigatório").max(120, "Nome muito longo"),
});

type EleicaoFormValues = z.infer<typeof eleicaoFormSchema>;

const editarEleicaoFormSchema = eleicaoFormSchema.extend({
  modo_terminal_habilitado: z.boolean(),
});

type EditarEleicaoFormValues = z.infer<typeof editarEleicaoFormSchema>;

const STATUS_LABEL: Record<StatusEleicao, string> = {
  rascunho: "Rascunho",
  aberta: "Aberta",
  fechada: "Fechada",
};

const STATUS_VARIANT: Record<StatusEleicao, "default" | "secondary" | "outline"> = {
  rascunho: "outline",
  aberta: "default",
  fechada: "secondary",
};

function NovaEleicaoForm() {
  const criarEleicao = useCriarEleicao();
  const form = useForm<EleicaoFormValues>({
    resolver: zodResolver(eleicaoFormSchema),
    defaultValues: { ano: new Date().getFullYear(), nome: "" },
  });

  async function handleSubmit(values: EleicaoFormValues) {
    try {
      await criarEleicao.mutateAsync(values);
      toast.success("Eleição criada com sucesso.");
      form.reset({ ano: new Date().getFullYear(), nome: "" });
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível criar a eleição.";
      toast.error(mensagem);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="flex flex-wrap items-start gap-4"
        aria-label="Formulário de nova eleição"
      >
        <FormField
          control={form.control}
          name="ano"
          render={({ field }) => (
            <FormItem className="w-32">
              <FormLabel>Ano</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                    )
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="nome"
          render={({ field }) => (
            <FormItem className="min-w-64 flex-1">
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input placeholder="Eleição Grêmio MQS 2026" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <ShimmerButton
          type="submit"
          disabled={criarEleicao.isPending}
          className="mt-7"
        >
          {criarEleicao.isPending ? "Criando..." : "Nova eleição"}
        </ShimmerButton>
      </form>
    </Form>
  );
}

function EditarEleicaoDialog({
  eleicao,
  open,
  onOpenChange,
}: {
  eleicao: Eleicao;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const atualizarEleicao = useAtualizarEleicao();
  const form = useForm<EditarEleicaoFormValues>({
    resolver: zodResolver(editarEleicaoFormSchema),
    defaultValues: {
      ano: eleicao.ano,
      nome: eleicao.nome,
      modo_terminal_habilitado: eleicao.modo_terminal_habilitado,
    },
  });

  async function handleSubmit(values: EditarEleicaoFormValues) {
    try {
      await atualizarEleicao.mutateAsync({ id: eleicao.id, payload: values });
      toast.success("Eleição atualizada com sucesso.");
      onOpenChange(false);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível atualizar a eleição.";
      toast.error(mensagem);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar eleição</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
              control={form.control}
              name="ano"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ano</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      value={field.value ?? ""}
                      onChange={(event) =>
                        field.onChange(
                          event.target.value === ""
                            ? undefined
                            : Number(event.target.value),
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="modo_terminal_habilitado"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Habilitar modo terminal</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Permite abrir uma urna compartilhada (terminal) para
                      votação sem login individual do eleitor.
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      aria-label="Habilitar modo terminal"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" disabled={atualizarEleicao.isPending}>
              {atualizarEleicao.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function EleicoesTable({ eleicoes }: { eleicoes: Eleicao[] }) {
  const abrirEleicao = useAbrirEleicao();
  const fecharEleicao = useFecharEleicao();
  const [editando, setEditando] = useState<Eleicao | null>(null);

  async function handleAbrir(eleicao: Eleicao) {
    try {
      await abrirEleicao.mutateAsync(eleicao.id);
      toast.success(`Eleição "${eleicao.nome}" aberta.`);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível abrir a eleição.";
      toast.error(mensagem);
    }
  }

  async function handleFechar(eleicao: Eleicao) {
    try {
      await fecharEleicao.mutateAsync(eleicao.id);
      toast.success(`Eleição "${eleicao.nome}" fechada.`);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível fechar a eleição.";
      toast.error(mensagem);
    }
  }

  if (eleicoes.length === 0) {
    return (
      <p className="px-4 py-6 text-center text-sm text-muted-foreground">
        Nenhuma eleição cadastrada ainda.
      </p>
    );
  }

  return (
    <>
    <table className="w-full text-sm">
      <thead className="bg-muted text-left text-muted-foreground">
        <tr>
          <th className="px-4 py-3 font-medium">Ano</th>
          <th className="px-4 py-3 font-medium">Nome</th>
          <th className="px-4 py-3 font-medium">Status</th>
          <th className="px-4 py-3 font-medium">Ações</th>
        </tr>
      </thead>
      <tbody>
        {eleicoes.map((eleicao) => (
          <tr key={eleicao.id} className="border-t border-border">
            <td className="px-4 py-3">{eleicao.ano}</td>
            <td className="px-4 py-3">{eleicao.nome}</td>
            <td className="px-4 py-3">
              <Badge variant={STATUS_VARIANT[eleicao.status]}>
                {STATUS_LABEL[eleicao.status]}
              </Badge>
            </td>
            <td className="px-4 py-3">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={eleicao.status === "fechada"}
                  onClick={() => setEditando(eleicao)}
                >
                  Editar
                </Button>
                <Button
                  size="sm"
                  disabled={
                    eleicao.status === "aberta" || abrirEleicao.isPending
                  }
                  onClick={() => handleAbrir(eleicao)}
                >
                  Abrir
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    eleicao.status !== "aberta" || fecharEleicao.isPending
                  }
                  onClick={() => handleFechar(eleicao)}
                >
                  Fechar
                </Button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {editando && (
      <EditarEleicaoDialog
        eleicao={editando}
        open={Boolean(editando)}
        onOpenChange={(open) => !open && setEditando(null)}
      />
    )}
    </>
  );
}

function EleicoesContent() {
  const { data: eleicoes, isLoading, isError } = useEleicoes();

  return (
    <main className="mx-auto max-w-6xl flex-1 p-6">
      <div className="mb-6 space-y-1">
        <h1 className="text-4xl font-bold tracking-tight">Eleições</h1>
        <p className="text-sm text-muted-foreground">
          Crie e gerencie o ciclo de vida das eleições do grêmio.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold">Nova eleição</CardTitle>
          <CardDescription>
            A eleição é criada com status &quot;rascunho&quot; e pode ser
            aberta após o cadastro de ao menos uma chapa ativa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NovaEleicaoForm />
        </CardContent>
      </Card>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Carregando eleições...</p>
      )}

      {isError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          Não foi possível carregar as eleições.
        </p>
      )}

      {!isLoading && !isError && (
        <section className="overflow-x-auto rounded-lg border border-border">
          <EleicoesTable eleicoes={eleicoes ?? []} />
        </section>
      )}
    </main>
  );
}

export default function AdminEleicoesPage() {
  return (
    <RequirePapel papeis={["ADMIN"]}>
      <EleicoesContent />
    </RequirePapel>
  );
}
