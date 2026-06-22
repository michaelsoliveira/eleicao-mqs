"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { getTerminalToken } from "@/lib/terminal-auth";

interface RequireTerminalProps {
  children: ReactNode;
}

/**
 * Guarda de rota dedicada ao Modo Terminal. Não usa `useAuth`/`RequirePapel`
 * — o token de terminal vive em armazenamento isolado (`lib/terminal-auth.ts`)
 * e não tem relação com a sessão global de staff/eleitor.
 */
export function RequireTerminal({ children }: RequireTerminalProps) {
  const router = useRouter();
  const [estado, setEstado] = useState<"verificando" | "autorizado" | "negado">(
    "verificando",
  );

  useEffect(() => {
    const token = getTerminalToken();
    if (!token) {
      setEstado("negado");
      router.replace("/terminal");
      return;
    }
    setEstado("autorizado");
  }, [router]);

  if (estado !== "autorizado") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Verificando terminal...</p>
      </div>
    );
  }

  return <>{children}</>;
}
