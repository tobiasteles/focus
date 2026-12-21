import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./index";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/** Para páginas protegidas: devolve a sessão ou manda para o login. */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/entrar");
  return session;
}
