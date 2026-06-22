"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ShimmerButton } from "@/components/magic";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { UsuarioStaffCreate } from "@/types/api";

const usuarioFormSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório").max(120, "Nome muito longo"),
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(8, "Senha deve ter no mínimo 8 caracteres"),
  papel: z.enum(["ADMIN", "MESA"], { message: "Selecione o papel" }),
});

type UsuarioFormValues = z.infer<typeof usuarioFormSchema>;

interface UsuarioFormProps {
  onSubmit: (payload: UsuarioStaffCreate) => Promise<void>;
  isSubmitting?: boolean;
  onCancel?: () => void;
}

export function UsuarioForm({ onSubmit, isSubmitting, onCancel }: UsuarioFormProps) {
  const form = useForm<UsuarioFormValues>({
    resolver: zodResolver(usuarioFormSchema),
    defaultValues: {
      nome: "",
      email: "",
      senha: "",
      papel: "MESA",
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) =>
          onSubmit({
            nome: values.nome.trim(),
            email: values.email.trim().toLowerCase(),
            senha: values.senha,
            papel: values.papel,
          }),
        )}
        className="space-y-4"
      >
        <FormField
          control={form.control}
          name="nome"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome completo</FormLabel>
              <FormControl>
                <Input placeholder="Maria Silva" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-mail (login)</FormLabel>
              <FormControl>
                <Input type="email" placeholder="mesa@escola.edu.br" {...field} />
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
              <FormLabel>Senha inicial</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Mínimo 8 caracteres" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="papel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Papel</FormLabel>
              <FormControl>
                <select
                  {...field}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="MESA">Mesa eleitoral</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-3 pt-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <ShimmerButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : "Cadastrar usuário"}
          </ShimmerButton>
        </div>
      </form>
    </Form>
  );
}
