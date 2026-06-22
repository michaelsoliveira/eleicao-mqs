"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { clearSession } from "@/lib/auth";

interface NavLink {
  href: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { href: "/admin/eleicoes", label: "Eleições" },
  { href: "/admin/usuarios", label: "Usuários" },
  { href: "/admin/eleitores", label: "Eleitores" },
  { href: "/mesa/chapas", label: "Chapas (mesa)" },
  { href: "/mesa/apuracao", label: "Apuração (mesa)" },
  { href: "/terminal", label: "Terminal (abrir)" },
  { href: "/terminal/votar", label: "Terminal (votar)" },
  { href: "/votar", label: "Login eleitor" },
  { href: "/urna", label: "Urna" },
  { href: "/comprovante", label: "Comprovante" },
  { href: "/login", label: "Login staff" },
];

export function TestNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleSair() {
    clearSession();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 overflow-x-auto p-3">
        <span className="mr-2 shrink-0 text-sm font-semibold text-muted-foreground">
          Navegação (testes):
        </span>
        {NAV_LINKS.map((link) => {
          const ativo = pathname === link.href;
          return (
            <Button
              key={link.href}
              asChild
              size="sm"
              variant={ativo ? "default" : "ghost"}
              className="shrink-0"
            >
              <Link href={link.href}>{link.label}</Link>
            </Button>
          );
        })}
        <Button
          size="sm"
          variant="outline"
          className="ml-auto shrink-0 text-destructive hover:text-destructive"
          onClick={handleSair}
        >
          Sair
        </Button>
      </nav>
    </header>
  );
}
