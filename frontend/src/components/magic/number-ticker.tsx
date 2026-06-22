"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export interface NumberTickerProps {
  value: number;
  className?: string;
  duration?: number;
}

/**
 * Wrapper simplificado do NumberTicker (magicui.design).
 * Contagem animada usada na apuração (mesa/apuracao).
 */
export function NumberTicker({
  value,
  className,
  duration = 600,
}: NumberTickerProps) {
  const [display, setDisplay] = useState(0);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const delta = value - from;
    let frame: number;

    function step(timestamp: number) {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      setDisplay(Math.round(from + delta * progress));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        fromRef.current = value;
        startRef.current = null;
      }
    }

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className={cn("tabular-nums", className)}>{display}</span>
  );
}
