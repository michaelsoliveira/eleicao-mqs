import { type HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type BentoGridProps = HTMLAttributes<HTMLDivElement>;

/**
 * Wrapper simplificado do BentoGrid (magicui.design).
 * Grade responsiva usada para preview de chapas na mesa eleitoral.
 */
export function BentoGrid({ className, children, ...props }: BentoGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
