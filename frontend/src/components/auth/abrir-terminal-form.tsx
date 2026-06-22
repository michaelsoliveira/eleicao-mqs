"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ShimmerButton } from "@/components/magic";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEleicoes } from "@/hooks/use-eleicoes";
import { useAbrirTerminal } from "@/hooks/use-terminal";
import { ApiError, api } from "@/lib/api";
import { getAccessToken, getPapel } from "@/lib/auth";
import type { Eleicao, TokenResponse } from "@/types/api";

const abrirTerminalSchema = z.object({
  email: z.string().min(1, "Informe o e-mail").email("E-mail inválido"),
  senha: z.string().min(1, "Informe a senha"),
});

type AbrirTerminalValues = z.infer<typeof abrirTerminalSchema>;

/**
 * Tela de abertura do Modo Terminal. Se já existir uma sessão de staff
 * (ADMIN/MESA) ativa neste navegador, pula o login e abre o terminal
 * direto com o token já salvo. Caso contrário (ex.: dispositivo físico
 * do terminal, sem ninguém logado), exibe o formulário de login de staff.
 * Em nenhum caso o token de staff é gravado em `lib/auth.ts`/`auth-context`
 * por causa desta tela — apenas usado para emitir o token de terminal
 * isolado (`lib/terminal-auth.ts`).
 */
export function AbrirTerminalForm() {
  const [staffAccessToken, setStaffAccessToken] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const token = getAccessToken();
    const papel = getPapel();
    setStaffAccessToken(token && (papel === "ADMIN" || papel === "MESA") ? token : null);
  }, []);

  if (staffAccessToken === undefined) {
    return <p className="text-sm text-muted-foreground">Verificando sessão...</p>;
  }

  if (staffAccessToken) {
    return <AbrirTerminalSessaoAtiva staffAccessToken={staffAccessToken} />;
  }

  return <AbrirTerminalLoginForm />;
}

function AbrirTerminalSessaoAtiva({ staffAccessToken }: { staffAccessToken: string }) {
  const router = useRouter();
  const abrirTerminal = useAbrirTerminal();
  const { data: eleicoes, isLoading, isError } = useEleicoes();
  const [erro, setErro] = useState<string | null>(null);

  const eleicaoAberta = eleicoes?.find((eleicao) => eleicao.status === "aberta") ?? null;

  async function handleAbrir() {
    if (!eleicaoAberta) return;
    setErro(null);
    try {
      await abrirTerminal.mutateAsync({ eleicaoId: eleicaoAberta.id, staffAccessToken });
      router.push("/terminal/votar");
    } catch (error) {
      setErro(
        error instanceof ApiError
          ? error.message
          : "Não foi possível abrir o terminal. Tente novamente.",
      );
    }
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando eleição...</p>;
  }

  if (isError) {
    return (
      <p role="alert" className="text-sm font-medium text-destructive">
        Não foi possível carregar as eleições.
      </p>
    );
  }

  if (!eleicaoAberta) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhuma eleição está aberta no momento.
      </p>
    );
  }

  if (!eleicaoAberta.modo_terminal_habilitado) {
    return (
      <p className="text-sm text-muted-foreground">
        O modo terminal não está habilitado para a eleição{" "}
        <strong>{eleicaoAberta.nome}</strong>.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Você já está autenticado como equipe da mesa. Abrir o terminal de
        votação para a eleição <strong>{eleicaoAberta.nome}</strong>?
      </p>

      {erro && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {erro}
        </p>
      )}

      <ShimmerButton
        type="button"
        onClick={handleAbrir}
        disabled={abrirTerminal.isPending}
        className="w-full"
      >
        {abrirTerminal.isPending ? "Abrindo..." : "Abrir terminal"}
      </ShimmerButton>
    </div>
  );
}

function AbrirTerminalLoginForm() {
  const router = useRouter();
  const abrirTerminal = useAbrirTerminal();
  const [erro, setErro] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AbrirTerminalValues>({
    resolver: zodResolver(abrirTerminalSchema),
    defaultValues: { email: "", senha: "" },
  });

  async function onSubmit(values: AbrirTerminalValues) {
    setErro(null);
    setIsSubmitting(true);
    try {
      const sessaoStaff = await api.post<TokenResponse>("/auth/staff", values);

      const eleicoes = await api.get<Eleicao[]>("/eleicoes", {
        headers: { Authorization: `Bearer ${sessaoStaff.access_token}` },
      });
      const eleicaoAberta = eleicoes.find((eleicao) => eleicao.status === "aberta");

      if (!eleicaoAberta) {
        setErro("Nenhuma eleição está aberta no momento.");
        return;
      }

      if (!eleicaoAberta.modo_terminal_habilitado) {
        setErro("O modo terminal não está habilitado para esta eleição.");
        return;
      }

      await abrirTerminal.mutateAsync({
        eleicaoId: eleicaoAberta.id,
        staffAccessToken: sessaoStaff.access_token,
      });
      router.push("/terminal/votar");
    } catch (error) {
      if (error instanceof ApiError) {
        setErro(error.message);
      } else {
        setErro("Não foi possível abrir o terminal. Tente novamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5"
        aria-label="Formulário de abertura do modo terminal"
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="username" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="senha"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {erro && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {erro}
          </p>
        )}

        <ShimmerButton type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Abrindo..." : "Abrir terminal"}
        </ShimmerButton>
      </form>
    </Form>
  );
}
