"use client";

import { useEffect, useState } from "react";

import { ChapaCard } from "@/components/election/chapa-card";
import { Input } from "@/components/ui/input";
import type { Chapa } from "@/types/api";

interface NumeroInputProps {
  chapas: Chapa[];
  onChapaEncontrada: (chapa: Chapa | null) => void;
  onConfirmar: () => void;
}

/**
 * Input numérico grande para votação por número de chapa. Busca a chapa
 * correspondente na lista já carregada (client-side) com debounce ~300ms
 * e mostra o preview. Enter confirma quando há uma chapa válida encontrada.
 */
export function NumeroInput({ chapas, onChapaEncontrada, onConfirmar }: NumeroInputProps) {
  const [valor, setValor] = useState("");
  const [chapaEncontrada, setChapaEncontrada] = useState<Chapa | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const numero = Number(valor);
      const encontrada =
        valor.length > 0 && !Number.isNaN(numero)
          ? chapas.find((chapa) => chapa.numero === numero) ?? null
          : null;
      setChapaEncontrada(encontrada);
      onChapaEncontrada(encontrada);
    }, 300);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor, chapas]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 2);
    setValor(digitsOnly);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && chapaEncontrada) {
      onConfirmar();
    }
  }

  return (
    <div className="space-y-4">
      <Input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        value={valor}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="00"
        aria-label="Número da chapa, digite e confirme para votar"
        className="h-24 text-center text-5xl font-black tabular-nums text-accent"
      />

      {valor.length > 0 && !chapaEncontrada && (
        <p className="text-center text-sm text-muted-foreground" role="status">
          Nenhuma chapa encontrada com o número {valor}.
        </p>
      )}

      {chapaEncontrada && (
        <div data-testid="preview-chapa-numero">
          <ChapaCard chapa={chapaEncontrada} />
        </div>
      )}
    </div>
  );
}
