import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { env } from "@/env";
import { getSession } from "@/server/auth/session";

export const metadata = { title: "Criar conta" };

export default async function CriarContaPage() {
  if (await getSession()) redirect("/hoje");
  if (!env.ALLOW_SIGNUP) {
    return (
      <>
        <h1 className="mb-3 text-xl font-semibold tracking-tight">Cadastro fechado</h1>
        <p className="text-muted-foreground">
          Esta instância não aceita novas contas. Se você já tem uma, é só entrar.
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold tracking-tight">Criar conta</h1>
      <AuthForm mode="criar-conta" />
    </>
  );
}
