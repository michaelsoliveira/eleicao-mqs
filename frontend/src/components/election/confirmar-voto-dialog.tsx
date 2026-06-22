"use client";

import { ChapaCard } from "@/components/election/chapa-card";
import { BorderBeam, ShimmerButton } from "@/components/magic";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Chapa } from "@/types/api";

interface ConfirmarVotoDialogProps {
  chapa: Chapa | null;
  open: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmar: () => void;
}

/**
 * Modal de confirmação final do voto. Deixa explícito que a ação é
 * irreversível — exibido antes do envio para `/votos`.
 */
export function ConfirmarVotoDialog({
  chapa,
  open,
  isSubmitting,
  onOpenChange,
  onConfirmar,
}: ConfirmarVotoDialogProps) {
  if (!chapa) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Confirma voto na chapa {chapa.numero} — {chapa.nome}?
          </DialogTitle>
          <DialogDescription>
            Esta ação é <strong>irreversível</strong>. Após confirmar, seu
            voto será registrado e não poderá ser alterado.
          </DialogDescription>
        </DialogHeader>

        <div className="relative rounded-lg">
          <ChapaCard chapa={chapa} />
          <BorderBeam className="rounded-lg" />
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="min-h-12"
          >
            Voltar
          </Button>
          <ShimmerButton
            type="button"
            onClick={onConfirmar}
            disabled={isSubmitting}
            className="min-h-12 flex-1"
          >
            {isSubmitting ? "Registrando voto..." : "Confirmar voto"}
          </ShimmerButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
