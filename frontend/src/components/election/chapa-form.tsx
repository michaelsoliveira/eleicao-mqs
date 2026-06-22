"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type ChangeEvent, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

import { CARGO_OPTIONS } from "@/components/election/cargo-label";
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
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Chapa, ChapaCreate } from "@/types/api";

const CORES_PRESET = [
  { valor: "#2563EB", nome: "Primária" },
  { valor: "#7C3AED", nome: "Accent" },
  { valor: "#22C55E", nome: "Sucesso" },
  { valor: "#F59E0B", nome: "Alerta" },
];

const COR_HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

const candidatoSchema = z.object({
  nome: z.string().min(1, "Nome do candidato é obrigatório"),
  cargo: z.enum(["PRESIDENTE", "VICE", "SECRETARIO", "TESOUREIRO"], {
    message: "Selecione um cargo válido",
  }),
});

const chapaFormSchema = z
  .object({
    numero: z
      .number({ message: "Informe o número da chapa" })
      .int("Número deve ser inteiro")
      .min(1, "Número deve ser entre 1 e 99")
      .max(99, "Número deve ser entre 1 e 99"),
    nome: z.string().min(1, "Nome da chapa é obrigatório").max(120, "Nome muito longo"),
    slogan: z.string().max(200, "Slogan muito longo").optional().or(z.literal("")),
    cor_destaque: z
      .string()
      .regex(COR_HEX_REGEX, "Cor deve estar no formato #RRGGBB")
      .optional()
      .or(z.literal("")),
    candidatos: z
      .array(candidatoSchema)
      .min(1, "Adicione ao menos um candidato"),
  })
  .refine(
    (dados) => dados.candidatos.some((candidato) => candidato.cargo === "PRESIDENTE"),
    {
      message: "A chapa precisa de ao menos um candidato com cargo Presidente",
      path: ["candidatos"],
    },
  );

export type ChapaFormValues = z.infer<typeof chapaFormSchema>;

interface ChapaFormProps {
  eleicaoId: string;
  onSubmit: (payload: ChapaCreate) => Promise<Chapa | void> | Chapa | void;
  isSubmitting?: boolean;
  onCancel?: () => void;
  /**
   * Envia a foto da chapa recém-criada (`POST /chapas/{id}/foto`). Como o
   * cadastro é feito em uma única etapa, o upload só ocorre depois que a
   * chapa existe — ou seja, após `onSubmit` resolver com sucesso.
   */
  onEnviarFoto?: (chapaId: string, arquivo: File) => Promise<unknown>;
}

export function ChapaForm({
  eleicaoId,
  onSubmit,
  isSubmitting,
  onCancel,
  onEnviarFoto,
}: ChapaFormProps) {
  const [erro, setErro] = useState<string | null>(null);
  const [arquivoFoto, setArquivoFoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);

  const form = useForm<ChapaFormValues>({
    resolver: zodResolver(chapaFormSchema),
    defaultValues: {
      numero: undefined,
      nome: "",
      slogan: "",
      cor_destaque: "",
      candidatos: [{ nome: "", cargo: "PRESIDENTE" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "candidatos",
  });

  async function handleSubmit(values: ChapaFormValues) {
    setErro(null);
    try {
      const chapaCriada = await onSubmit({
        eleicao_id: eleicaoId,
        numero: values.numero,
        nome: values.nome,
        slogan: values.slogan || null,
        cor_destaque: values.cor_destaque || null,
        candidatos: values.candidatos.map((candidato, index) => ({
          nome: candidato.nome,
          cargo: candidato.cargo,
          ordem: index,
        })),
      });

      if (chapaCriada && arquivoFoto && onEnviarFoto) {
        setEnviandoFoto(true);
        try {
          await onEnviarFoto(chapaCriada.id, arquivoFoto);
        } catch {
          setErro(
            "Chapa salva, mas não foi possível enviar a foto. Tente novamente em Editar.",
          );
        } finally {
          setEnviandoFoto(false);
        }
      }
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar a chapa. Tente novamente.",
      );
    }
  }

  function handleSelecionarFoto(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0] ?? null;
    setArquivoFoto(arquivo);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(arquivo ? URL.createObjectURL(arquivo) : null);
  }

  const corSelecionada = form.watch("cor_destaque");

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-6"
        aria-label="Formulário de cadastro de chapa"
      >
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="numero"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Número</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    max={99}
                    placeholder="1"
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
                <FormLabel>Nome da chapa</FormLabel>
                <FormControl>
                  <Input placeholder="Chapa Renovação" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="slogan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slogan (opcional)</FormLabel>
              <FormControl>
                <Input placeholder="Juntos por mais MQS" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="cor_destaque"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cor de destaque (opcional)</FormLabel>
              <div className="flex flex-wrap items-center gap-3">
                {CORES_PRESET.map((preset) => (
                  <button
                    key={preset.valor}
                    type="button"
                    aria-label={`Selecionar cor ${preset.nome}`}
                    title={preset.nome}
                    onClick={() =>
                      field.onChange(
                        corSelecionada === preset.valor ? "" : preset.valor,
                      )
                    }
                    className={cn(
                      "h-8 w-8 rounded-full border-2 transition-transform",
                      corSelecionada === preset.valor
                        ? "scale-110 border-foreground"
                        : "border-transparent",
                    )}
                    style={{ backgroundColor: preset.valor }}
                  />
                ))}
                <FormControl>
                  <Input
                    placeholder="#2563EB"
                    className="w-32"
                    {...field}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <Label htmlFor="chapa-foto">Foto da chapa (opcional)</Label>
          <div className="flex items-center gap-4">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Pré-visualização da foto da chapa"
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">
                Sem foto
              </span>
            )}
            <input
              id="chapa-foto"
              type="file"
            accept="image/png,image/jpeg,image/webp"
              onChange={handleSelecionarFoto}
              disabled={!onEnviarFoto}
              className="text-sm text-muted-foreground"
            />
          </div>
          {!onEnviarFoto && (
            <p className="text-xs text-muted-foreground">
              A foto pode ser enviada depois de salvar a chapa.
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Candidatos</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ nome: "", cargo: "VICE" })}
            >
              Adicionar candidato
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((item, index) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_160px_auto] items-start gap-3 rounded-md border border-border p-3"
              >
                <FormField
                  control={form.control}
                  name={`candidatos.${index}.nome`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome do candidato" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`candidatos.${index}.cargo`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Cargo</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          {CARGO_OPTIONS.map((opcao) => (
                            <option key={opcao.value} value={opcao.value}>
                              {opcao.label}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-6 text-destructive hover:text-destructive"
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                >
                  Remover
                </Button>
              </div>
            ))}
          </div>

          {form.formState.errors.candidatos?.root && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {form.formState.errors.candidatos.root.message}
            </p>
          )}
          {form.formState.errors.candidatos?.message && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {form.formState.errors.candidatos.message}
            </p>
          )}
        </div>

        {erro && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {erro}
          </p>
        )}

        <div className="flex justify-end gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <ShimmerButton type="submit" disabled={isSubmitting || enviandoFoto}>
            {enviandoFoto
              ? "Enviando foto..."
              : isSubmitting
                ? "Salvando..."
                : "Salvar chapa"}
          </ShimmerButton>
        </div>
      </form>
    </Form>
  );
}
