"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { NumericInput } from "@/components/auth/numeric-input";
import { ShimmerButton } from "@/components/magic";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/context/auth-context";
import { ApiError, api } from "@/lib/api";
import type { TokenResponse } from "@/types/api";

const eleitorLoginSchema = z.object({
  cpf: z.string().regex(/^\d{11}$/, "CPF deve conter 11 números"),
  nascimento: z
    .string()
    .regex(/^\d{8}$/, "Nascimento: 8 números (DDMMAAAA)"),
});

type EleitorLoginValues = z.infer<typeof eleitorLoginSchema>;

export function EleitorLoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [erro, setErro] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<EleitorLoginValues>({
    resolver: zodResolver(eleitorLoginSchema),
    defaultValues: { cpf: "", nascimento: "" },
  });

  async function onSubmit(values: EleitorLoginValues) {
    setErro(null);
    setIsSubmitting(true);
    try {
      const resposta = await api.post<TokenResponse>(
        "/auth/eleitor",
        values,
      );
      login(resposta);
      router.push(resposta.redirect);
    } catch (error) {
      if (error instanceof ApiError) {
        setErro(error.message);
      } else {
        setErro("Não foi possível entrar. Tente novamente.");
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
        aria-label="Formulário de login do eleitor"
      >
        <FormField
          control={form.control}
          name="cpf"
          render={({ field }) => (
            <FormItem>
              <FormLabel>CPF</FormLabel>
              <FormControl>
                <NumericInput
                  maxLength={11}
                  placeholder="04576213268"
                  aria-label="CPF, somente números"
                  value={field.value}
                  onValueChange={field.onChange}
                  className="min-h-12 text-base"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="nascimento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data de nascimento (DDMMAAAA)</FormLabel>
              <FormControl>
                <NumericInput
                  maxLength={8}
                  placeholder="04071987"
                  aria-label="Data de nascimento, formato dia mês ano, somente números"
                  value={field.value}
                  onValueChange={field.onChange}
                  className="min-h-12 text-base"
                />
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

        <ShimmerButton
          type="submit"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Entrando..." : "Entrar e votar"}
        </ShimmerButton>
      </form>
    </Form>
  );
}
