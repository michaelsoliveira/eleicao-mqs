import { AnimatedGradientText } from "@/components/magic";
import { AbrirTerminalForm } from "@/components/auth/abrir-terminal-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function TerminalPage() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <AnimatedGradientText className="text-4xl font-bold tracking-tight">
            Modo Terminal
          </AnimatedGradientText>
          <p className="text-sm text-muted-foreground">
            Abertura de urna compartilhada — autentique-se como mesa
            eleitoral ou administrador.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">Abrir terminal</CardTitle>
            <CardDescription>
              Informe seu e-mail e senha de equipe para liberar o terminal
              de votação.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AbrirTerminalForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
