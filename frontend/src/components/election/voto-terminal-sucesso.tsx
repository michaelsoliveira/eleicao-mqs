"use client";

import { useEffect } from "react";

import { AnimatedGradientText, Confetti } from "@/components/magic";

const TEMPO_AUTO_RESET_MS = 4500;

interface VotoTerminalSucessoProps {
  onFinalizar: () => void;
}

/**
 * Tela de confirmação do Modo Terminal. Diferente do comprovante do
 * eleitor autenticado, aqui NÃO há hash (votação anônima compartilhada) —
 * apenas uma mensagem simples, antes de liberar o terminal para o próximo
 * eleitor votar.
 */
export function VotoTerminalSucesso({ onFinalizar }: VotoTerminalSucessoProps) {
  useEffect(() => {
    const timeout = setTimeout(onFinalizar, TEMPO_AUTO_RESET_MS);
    return () => clearTimeout(timeout);
  }, [onFinalizar]);

  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-background p-6">
      <Confetti fire />
      <div className="w-full max-w-md space-y-4 text-center">
        <AnimatedGradientText className="text-3xl font-bold tracking-tight">
          Voto registrado com sucesso!
        </AnimatedGradientText>
        <p className="text-base text-muted-foreground">
          Obrigado por votar. O terminal será liberado para o próximo
          eleitor em alguns segundos.
        </p>
      </div>
    </main>
  );
}
