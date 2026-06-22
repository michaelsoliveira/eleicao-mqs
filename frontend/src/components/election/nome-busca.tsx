"use client";

import { useMemo, useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import type { Chapa } from "@/types/api";

const MIN_CARACTERES = 2;

interface NomeBuscaProps {
  chapas: Chapa[];
  chapaSelecionada: Chapa | null;
  onSelecionar: (chapa: Chapa | null) => void;
}

/**
 * Destaca o termo buscado dentro do nome da chapa, usando <mark> com
 * cor de accent suave conforme o design system.
 */
function NomeDestacado({ nome, termo }: { nome: string; termo: string }) {
  if (termo.length < MIN_CARACTERES) return <>{nome}</>;

  const indice = nome.toLowerCase().indexOf(termo.toLowerCase());
  if (indice === -1) return <>{nome}</>;

  const antes = nome.slice(0, indice);
  const destaque = nome.slice(indice, indice + termo.length);
  const depois = nome.slice(indice + termo.length);

  return (
    <>
      {antes}
      <mark className="rounded bg-accent/20 px-0.5 text-accent-foreground">
        {destaque}
      </mark>
      {depois}
    </>
  );
}

/**
 * Busca de chapa por nome com filtro client-side a partir de 2 caracteres.
 * Usa o componente Command (shadcn) sem o wrapper de diálogo, exibindo a
 * lista filtrada inline.
 */
export function NomeBusca({ chapas, chapaSelecionada, onSelecionar }: NomeBuscaProps) {
  const [termo, setTermo] = useState("");

  const resultados = useMemo(() => {
    if (termo.trim().length < MIN_CARACTERES) return [];
    const termoNormalizado = termo.trim().toLowerCase();
    return chapas.filter((chapa) =>
      chapa.nome.toLowerCase().includes(termoNormalizado),
    );
  }, [chapas, termo]);

  return (
    <div className="space-y-3">
      <Command className="rounded-lg border border-border" shouldFilter={false}>
        <CommandInput
          value={termo}
          onValueChange={setTermo}
          placeholder="Digite o nome da chapa (mínimo 2 letras)"
          aria-label="Buscar chapa pelo nome"
          className="h-12 text-base"
        />
        <CommandList>
          {termo.trim().length < MIN_CARACTERES ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              Digite ao menos {MIN_CARACTERES} caracteres para buscar.
            </p>
          ) : (
            <CommandEmpty>Nenhuma chapa encontrada.</CommandEmpty>
          )}

          {resultados.map((chapa) => (
            <CommandItem
              key={chapa.id}
              value={chapa.id}
              onSelect={() => onSelecionar(chapa)}
              className={cn(
                "flex items-center justify-between gap-3 py-3",
                chapaSelecionada?.id === chapa.id && "bg-primary/10",
              )}
            >
              <span className="flex items-center gap-3">
                <span className="text-lg font-bold text-accent" aria-hidden>
                  {chapa.numero}
                </span>
                <span>
                  <NomeDestacado nome={chapa.nome} termo={termo.trim()} />
                </span>
              </span>
            </CommandItem>
          ))}
        </CommandList>
      </Command>
    </div>
  );
}
