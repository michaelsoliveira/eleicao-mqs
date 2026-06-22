import { type HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type AnimatedGradientTextProps = HTMLAttributes<HTMLSpanElement>;

/**
 * Wrapper simplificado do AnimatedGradientText (magicui.design).
 * Gradiente primary → accent, usado em títulos hero (ex.: /login).
 */
export function AnimatedGradientText({
  className,
  children,
  ...props
}: AnimatedGradientTextProps) {
  return (
    <span
      className={cn(
        "inline-block bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] bg-clip-text text-transparent",
        "motion-safe:animate-gradient-text",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
