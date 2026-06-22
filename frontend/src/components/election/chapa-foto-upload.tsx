"use client";

import { type ChangeEvent, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { resolveStaticUrl } from "@/lib/static-url";
import type { Chapa } from "@/types/api";

const TIPOS_ACEITOS = "image/png,image/jpeg,image/webp";
const MAX_MB = 2;

interface ChapaFotoUploadProps {
  chapa: Chapa;
  onEnviar: (arquivo: File) => Promise<unknown>;
  disabled?: boolean;
}

export function ChapaFotoUpload({ chapa, onEnviar, disabled }: ChapaFotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const fotoUrl = resolveStaticUrl(chapa.foto_url);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0];
    event.target.value = "";
    if (!arquivo) return;

    if (arquivo.size > MAX_MB * 1024 * 1024) {
      toast.error(`Imagem muito grande. Máximo: ${MAX_MB} MB.`);
      return;
    }

    setEnviando(true);
    try {
      await onEnviar(arquivo);
      toast.success("Foto atualizada.");
    } catch {
      toast.error("Não foi possível enviar a foto.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {fotoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={fotoUrl}
          alt={`Foto da chapa ${chapa.nome}`}
          className="h-8 w-8 rounded-full object-cover"
        />
      ) : (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-[10px] text-muted-foreground">
          —
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={TIPOS_ACEITOS}
        className="sr-only"
        onChange={handleChange}
        disabled={disabled || enviando}
        aria-label={`Enviar foto da chapa ${chapa.nome}`}
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || enviando}
        onClick={() => inputRef.current?.click()}
      >
        {enviando ? "Enviando..." : fotoUrl ? "Trocar foto" : "Enviar foto"}
      </Button>
    </div>
  );
}
