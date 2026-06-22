import { cn } from "@/lib/utils";

export interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
}

/**
 * Wrapper simplificado do BorderBeam (magicui.design).
 * Indica seleção (ex.: chapa selecionada na urna) — ring-2 + glow animado.
 */
export function BorderBeam({ className, duration = 6 }: BorderBeamProps) {
  return (
    <div
      aria-hidden
      style={{ animationDuration: `${duration}s` }}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-primary",
        "motion-safe:animate-pulse",
        className,
      )}
    />
  );
}
