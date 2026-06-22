"use client";

import { useEffect, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface ChapaModalProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Modal simples (sem dependência de Radix Dialog) para o formulário de
 * cadastro/edição de chapas. Focus trap básico via Escape + overlay clique.
 */
export function ChapaModal({
  open,
  title,
  description,
  onClose,
  children,
}: ChapaModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 p-4 pt-12 sm:pt-20"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "w-full max-w-2xl rounded-lg border border-border bg-card p-6 shadow-lg",
        )}
      >
        <div className="mb-4 space-y-1">
          <h2 className="text-2xl font-semibold">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
