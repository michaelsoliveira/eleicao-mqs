"use client";

import { useState } from "react";

import { NomeBusca } from "@/components/election/nome-busca";
import { NumeroInput } from "@/components/election/numero-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Chapa } from "@/types/api";

type ModoUrna = "numero" | "nome";

interface UrnaTabsProps {
  chapas: Chapa[];
  onChapaSelecionada: (chapa: Chapa | null, modo: ModoUrna) => void;
  onConfirmar: () => void;
}

/**
 * Abas "Por número" e "Por nome" da urna. Preserva a seleção de chapa ao
 * trocar de aba quando a chapa encontrada/selecionada é a mesma.
 */
export function UrnaTabs({ chapas, onChapaSelecionada, onConfirmar }: UrnaTabsProps) {
  const [chapaAtual, setChapaAtual] = useState<Chapa | null>(null);
  const [modo, setModo] = useState<ModoUrna>("numero");

  function handleChapaPorNumero(chapa: Chapa | null) {
    setChapaAtual(chapa);
    onChapaSelecionada(chapa, "numero");
  }

  function handleChapaPorNome(chapa: Chapa | null) {
    setChapaAtual(chapa);
    onChapaSelecionada(chapa, "nome");
  }

  function handleTabChange(novoModo: string) {
    setModo(novoModo as ModoUrna);
    // Mantém a chapa atual ao trocar de aba (mesma chapa selecionada).
    onChapaSelecionada(chapaAtual, novoModo as ModoUrna);
  }

  return (
    <Tabs value={modo} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid h-14 w-full grid-cols-2">
        <TabsTrigger value="numero" className="min-h-12 text-base">
          Por número
        </TabsTrigger>
        <TabsTrigger value="nome" className="min-h-12 text-base">
          Por nome
        </TabsTrigger>
      </TabsList>

      <TabsContent value="numero" className="mt-6">
        <NumeroInput
          chapas={chapas}
          onChapaEncontrada={handleChapaPorNumero}
          onConfirmar={onConfirmar}
        />
      </TabsContent>

      <TabsContent value="nome" className="mt-6">
        <NomeBusca
          chapas={chapas}
          chapaSelecionada={modo === "nome" ? chapaAtual : null}
          onSelecionar={handleChapaPorNome}
        />
      </TabsContent>
    </Tabs>
  );
}
