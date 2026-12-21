import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getSession } from "@/server/auth/session";

export const metadata = { title: "Entrar" };

export default async function EntrarPage() {
  if (await getSession()) redirect("/hoje");
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold tracking-tight">Entrar</h1>
      <AuthForm mode="entrar" />
    </>
  );
}
