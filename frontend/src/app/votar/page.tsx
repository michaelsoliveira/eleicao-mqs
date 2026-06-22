import Link from "next/link";

import { AnimatedGradientText } from "@/components/magic";
import { EleitorLoginForm } from "@/components/auth/eleitor-login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function VotarPage() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <AnimatedGradientText className="text-4xl font-bold tracking-tight">
            Eleição Grêmio MQS
          </AnimatedGradientText>
          <p className="text-sm text-muted-foreground">
            Informe seus dados para acessar a urna e votar
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              Identificação do eleitor
            </CardTitle>
            <CardDescription>
              Use o CPF e a data de nascimento cadastrados, somente números.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EleitorLoginForm />
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          É da mesa eleitoral ou administração?{" "}
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Entrar como equipe
          </Link>
        </p>
      </div>
    </main>
  );
}
