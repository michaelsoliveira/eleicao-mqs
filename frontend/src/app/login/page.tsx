import Link from "next/link";

import { AnimatedGradientText } from "@/components/magic";
import { StaffLoginForm } from "@/components/auth/staff-login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <AnimatedGradientText className="text-4xl font-bold tracking-tight">
            Eleição Grêmio MQS
          </AnimatedGradientText>
          <p className="text-sm text-muted-foreground">
            Acesso da equipe (mesa eleitoral e administração)
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              Entrar
            </CardTitle>
            <CardDescription>
              Informe seu e-mail e senha cadastrados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StaffLoginForm />
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          É eleitor?{" "}
          <Link
            href="/votar"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Entrar para votar
          </Link>
        </p>
      </div>
    </main>
  );
}
