"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

export interface ConfettiProps {
  /** Dispara a animação uma única vez quando muda para `true`. */
  fire: boolean;
  className?: string;
}

const CORES = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--success))",
  "hsl(var(--warning))",
];

const PARTICULAS = Array.from({ length: 24 }, (_, i) => i);

/**
 * Wrapper simplificado do Confetti (magicui.design) — disparo sutil de
 * partículas CSS após o voto ser confirmado, uma única vez. Respeita
 * `prefers-reduced-motion` não renderizando nada quando ativo.
 */
export function Confetti({ fire, className }: ConfettiProps) {
  const [ativo, setAtivo] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
  }, []);

  useEffect(() => {
    if (!fire || reducedMotion) return;
    setAtivo(true);
    const timeout = setTimeout(() => setAtivo(false), 1500);
    return () => clearTimeout(timeout);
  }, [fire, reducedMotion]);

  if (!ativo || reducedMotion) return null;

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-50 overflow-hidden",
        className,
      )}
    >
      {PARTICULAS.map((i) => (
        <span
          key={i}
          className="absolute top-0 h-2 w-2 rounded-full motion-safe:animate-confetti-fall"
          style={{
            left: `${(i / PARTICULAS.length) * 100}%`,
            backgroundColor: CORES[i % CORES.length],
            animationDelay: `${(i % 6) * 80}ms`,
          }}
        />
      ))}
    </div>
  );
}
