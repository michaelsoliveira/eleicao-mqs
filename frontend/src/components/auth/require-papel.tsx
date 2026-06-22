"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/context/auth-context";
import type { Papel } from "@/types/api";

interface RequirePapelProps {
  papeis: Papel[];
  children: ReactNode;
}

/**
 * Guarda de rota client-side: redireciona para /login quando o usuário
 * não está autenticado ou não possui um dos papéis permitidos.
 */
export function RequirePapel({ papeis, children }: RequirePapelProps) {
  const router = useRouter();
  const { papel, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !papel || !papeis.includes(papel)) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, papel, papeis, router]);

  if (isLoading || !isAuthenticated || !papel || !papeis.includes(papel)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Verificando acesso...</p>
      </div>
    );
  }

  return <>{children}</>;
}
