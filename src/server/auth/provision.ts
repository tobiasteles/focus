import { db } from "@/server/db";
import { areas, userSettings } from "@/server/db/schema";

export const DEFAULT_AREAS = [
  { name: "Trabalho", color: "musgo" },
  { name: "Casa", color: "ambar" },
  { name: "Faculdade", color: "lago" },
  { name: "Família", color: "rosa" },
  { name: "Projetos", color: "violeta" },
  { name: "Pessoal", color: "pedra" },
] as const;

/** Cria as configurações e as áreas iniciais de um usuário recém-criado. */
export async function provisionUser(userId: string) {
  await db.insert(userSettings).values({ userId }).onConflictDoNothing();
  await db
    .insert(areas)
    .values(DEFAULT_AREAS.map((a, position) => ({ userId, position, ...a })))
    .onConflictDoNothing();
}
