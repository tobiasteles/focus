"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-mail ou senha incorretos.",
  USER_ALREADY_EXISTS: "Já existe uma conta com este e-mail.",
  PASSWORD_TOO_SHORT: "A senha precisa ter pelo menos 8 caracteres.",
  INVALID_EMAIL: "Informe um e-mail válido.",
};

export function AuthForm({ mode }: { mode: "entrar" | "criar-conta" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const signup = mode === "criar-conta";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    const { error: err } = signup
      ? await authClient.signUp.email({ email, password, name: String(f.get("name")).trim() })
      : await authClient.signIn.email({ email, password });
    setPending(false);
    if (err) {
      setError(
        (err.code && MESSAGES[err.code]) || err.message || "Algo deu errado. Tente de novo.",
      );
      return;
    }
    router.push("/hoje");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {signup && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Como devo te chamar?</Label>
          <Input id="name" name="name" autoComplete="given-name" required />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          name="password"
          type="password"
          minLength={8}
          autoComplete={signup ? "new-password" : "current-password"}
          required
        />
        {signup && <p className="text-sm text-muted-foreground">Mínimo de 8 caracteres.</p>}
      </div>
      <p role="alert" aria-live="polite" className="min-h-5 text-sm text-danger">
        {error}
      </p>
      <Button type="submit" disabled={pending}>
        {pending ? "Aguarde…" : signup ? "Criar conta" : "Entrar"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {signup ? (
          <>
            Já tem conta?{" "}
            <Link
              href="/entrar"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Entrar
            </Link>
          </>
        ) : (
          <>
            Primeira vez aqui?{" "}
            <Link
              href="/criar-conta"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Criar conta
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
