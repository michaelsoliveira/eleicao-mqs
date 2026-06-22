"use client";

import { type ButtonHTMLAttributes, forwardRef } from "react";

import { cn } from "@/lib/utils";

export interface ShimmerButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  shimmerColor?: string;
  background?: string;
}

/**
 * Wrapper simplificado do ShimmerButton (magicui.design) aplicando os
 * tokens de design do projeto. CTA principal — min-height 48px (touch target).
 */
export const ShimmerButton = forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      className,
      shimmerColor = "#ffffff",
      background = "hsl(var(--primary))",
      children,
      style,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        style={
          {
            "--shimmer-color": shimmerColor,
            background,
            ...style,
          } as React.CSSProperties
        }
        className={cn(
          "group relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-lg px-6 py-3 font-medium text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed",
          "motion-safe:before:absolute motion-safe:before:inset-0 motion-safe:before:-translate-x-full motion-safe:before:bg-gradient-to-r motion-safe:before:from-transparent motion-safe:before:via-white/30 motion-safe:before:to-transparent motion-safe:before:transition-transform motion-safe:before:duration-700 motion-safe:hover:before:translate-x-full",
          className,
        )}
        {...props}
      >
        <span className="relative z-10">{children}</span>
      </button>
    );
  },
);

ShimmerButton.displayName = "ShimmerButton";
