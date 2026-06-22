"use client";

import { useState } from "react";
import { toast } from "sonner";

import { UsuarioForm } from "@/components/admin/usuario-form";
import { RequirePapel } from "@/components/auth/require-papel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useCriarUsuarioStaff,
  useDesativarUsuarioStaff,
  useUsuariosStaff,
} from "@/hooks/use-usuarios";
import { ApiError } from "@/lib/api";
import type { UsuarioStaff, UsuarioStaffCreate } from "@/types/api";

const PAPEL_LABEL: Record<UsuarioStaff["papel"], string> = {
  ADMIN: "Administrador",
  MESA: "Mesa eleitoral",
};

function UsuariosTable() {
  const { data: usuarios, isLoading, isError } = useUsuariosStaff();
  const desativar = useDesativarUsuarioStaff();

  async function handleDesativar(usuario: UsuarioStaff) {
    try {
      await desativar.mutateAsync(usuario.id);
      toast.success(`Usuário ${usuario.nome} desativado.`);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível desativar o usuário.";
      toast.error(mensagem);
    }
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Carregando usuários...</p>;
  }

  if (isError) {
    return (
      <p role="alert" className="text-sm font-medium text-destructive">
        Não foi possível carregar os usuários.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Nome</th>
            <th className="px-4 py-3 font-medium">E-mail</th>
            <th className="px-4 py-3 font-medium">Papel</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Ações</th>
          </tr>
        </thead>
        <tbody>
          {(usuarios ?? []).map((usuario) => (
            <tr key={usuario.id} className="border-t border-border">
              <td className="px-4 py-3">{usuario.nome}</td>
              <td className="px-4 py-3">{usuario.email}</td>
              <td className="px-4 py-3">
                <Badge variant={usuario.papel === "ADMIN" ? "default" : "secondary"}>
                  {PAPEL_LABEL[usuario.papel]}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Badge variant={usuario.ativo ? "default" : "outline"}>
                  {usuario.ativo ? "Ativo" : "Inativo"}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  disabled={!usuario.ativo || desativar.isPending}
                  onClick={() => handleDesativar(usuario)}
                >
                  Desativar
                </Button>
              </td>
            </tr>
          ))}
          {(usuarios ?? []).length === 0 && (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-6 text-center text-muted-foreground"
              >
                Nenhum usuário cadastrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminUsuariosPage() {
  const [modalAberto, setModalAberto] = useState(false);
  const criarUsuario = useCriarUsuarioStaff();

  async function handleCriar(payload: UsuarioStaffCreate) {
    try {
      await criarUsuario.mutateAsync(payload);
      toast.success("Usuário cadastrado com sucesso.");
      setModalAberto(false);
    } catch (error) {
      const mensagem =
        error instanceof ApiError
          ? error.message
          : "Não foi possível cadastrar o usuário.";
      toast.error(mensagem);
      throw error;
    }
  }

  return (
    <RequirePapel papeis={["ADMIN"]}>
      <main className="mx-auto max-w-4xl flex-1 space-y-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold tracking-tight">Usuários</h1>
            <p className="text-sm text-muted-foreground">
              Cadastre administradores e membros da mesa eleitoral.
            </p>
          </div>
          <Button onClick={() => setModalAberto(true)}>Novo usuário</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">Equipe</CardTitle>
            <CardDescription>
              Apenas usuários com papel Admin ou Mesa. Eleitores entram pela
              whitelist (CPF + data de nascimento), não por esta tela.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UsuariosTable />
          </CardContent>
        </Card>

        <Dialog open={modalAberto} onOpenChange={setModalAberto}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Novo usuário</DialogTitle>
              <DialogDescription>
                O membro usará o e-mail e a senha definidos para entrar em{" "}
                <code>/login</code>.
              </DialogDescription>
            </DialogHeader>
            <UsuarioForm
              onSubmit={handleCriar}
              isSubmitting={criarUsuario.isPending}
              onCancel={() => setModalAberto(false)}
            />
          </DialogContent>
        </Dialog>
      </main>
    </RequirePapel>
  );
}
