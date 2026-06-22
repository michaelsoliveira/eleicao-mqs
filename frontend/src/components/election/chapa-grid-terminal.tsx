"use client";

import { useState } from "react";

import { ChapaCard } from "@/components/election/chapa-card";
import { ConfirmarVotoDialog } from "@/components/election/confirmar-voto-dialog";
import { ShimmerButton } from "@/components/magic";
import type { Chapa } from "@/types/api";

interface ChapaGridTerminalProps {
  chapas: Chapa[];
  isSubmitting: boolean;
  onVotar: (chapa: Chapa) => Promise<void> | void;
}

/**
 * Grid de seleção de chapas do Modo Terminal: o eleitor toca em um card
 * para selecioná-lo e confirma o voto em um dialog antes do envio
 * irreversível para `/terminal/votos`.
 */
export function ChapaGridTerminal({
  chapas,
  isSubmitting,
  onVotar,
}: ChapaGridTerminalProps) {
  const [chapaSelecionada, setChapaSelecionada] = useState<Chapa | null>(null);
  const [dialogAberto, setDialogAberto] = useState(false);

  function handleSelecionar(chapa: Chapa) {
    setChapaSelecionada((atual) => (atual?.id === chapa.id ? null : chapa));
  }

  async function handleConfirmar() {
    if (!chapaSelecionada) return;
    await onVotar(chapaSelecionada);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {chapas.map((chapa) => (
          <ChapaCard
            key={chapa.id}
            chapa={chapa}
            selecionada={chapaSelecionada?.id === chapa.id}
            onSelecionar={() => handleSelecionar(chapa)}
          />
        ))}
      </div>

      <div className="flex justify-center">
        <ShimmerButton
          type="button"
          disabled={!chapaSelecionada}
          onClick={() => setDialogAberto(true)}
          className="min-h-12 w-full max-w-sm"
        >
          Votar
        </ShimmerButton>
      </div>

      <ConfirmarVotoDialog
        chapa={chapaSelecionada}
        open={dialogAberto}
        isSubmitting={isSubmitting}
        onOpenChange={setDialogAberto}
        onConfirmar={handleConfirmar}
      />
    </div>
  );
}
