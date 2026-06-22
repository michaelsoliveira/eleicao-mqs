import { type HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type MagicCardProps = HTMLAttributes<HTMLDivElement>;

/**
 * Wrapper simplificado do MagicCard (magicui.design).
 * Card com hover glow usando os tokens do design system.
 */
export function MagicCard({ className, children, ...props }: MagicCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-lg border border-border bg-card p-4 shadow-sm transition-shadow",
        "hover:shadow-lg hover:shadow-primary/10",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
