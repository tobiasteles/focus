import { and, asc, eq, isNull, sql } from "drizzle-orm";
import type { AreaColor } from "@/lib/areas";
import { db } from "@/server/db";
import { areas } from "@/server/db/schema";

export const listAreas = (userId: string) =>
  db
    .select()
    .from(areas)
    .where(and(eq(areas.userId, userId), isNull(areas.archivedAt)))
    .orderBy(asc(areas.position), asc(areas.createdAt));

export async function createArea(userId: string, name: string, color: AreaColor) {
  const [row] = await db
    .insert(areas)
    .values({
      userId,
      name,
      color,
      position: sql`(select coalesce(max(${areas.position}), 0) + 1 from ${areas} where ${areas.userId} = ${userId})`,
    })
    .onConflictDoNothing()
    .returning();
  return row ?? null;
}

const own = (userId: string, id: string) => and(eq(areas.userId, userId), eq(areas.id, id));

export const renameArea = (userId: string, id: string, name: string) =>
  db.update(areas).set({ name }).where(own(userId, id));

export const setAreaAiExcluded = (userId: string, id: string, aiExcluded: boolean) =>
  db.update(areas).set({ aiExcluded }).where(own(userId, id));

/** Arquivar preserva as tarefas (elas só deixam de ter área visível). */
export const archiveArea = (userId: string, id: string) =>
  db.update(areas).set({ archivedAt: new Date() }).where(own(userId, id));
