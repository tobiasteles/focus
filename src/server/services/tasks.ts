import { and, asc, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { addDays, type ISODate, nextMonday } from "@/lib/dates";
import { db } from "@/server/db";
import type { SessionOutcome, TaskEventType } from "@/server/db/schema";
import { areas, taskEvents, taskSessions, tasks, userSettings } from "@/server/db/schema";
import type { RescheduleMode, TaskInput } from "@/server/validation";

export type Task = typeof tasks.$inferSelect;
export type TaskWithSubs = Task & { subtasks: Task[] };

const mine = (userId: string, id: string) => and(eq(tasks.userId, userId), eq(tasks.id, id));
const isOpenStatus = inArray(tasks.status, ["todo", "doing"]);

export async function getUserTimezone(userId: string): Promise<string> {
  const row = await db.query.userSettings.findFirst({ where: eq(userSettings.userId, userId) });
  return row?.timezone ?? "America/Sao_Paulo";
}

async function logEvent(
  userId: string,
  taskId: string,
  type: TaskEventType,
  fromDate: ISODate | null = null,
  toDate: ISODate | null = null,
) {
  await db.insert(taskEvents).values({ userId, taskId, type, fromDate, toDate });
}

async function assertOwnArea(userId: string, areaId: string | null) {
  if (!areaId) return;
  const a = await db.query.areas.findFirst({
    where: and(eq(areas.id, areaId), eq(areas.userId, userId)),
  });
  if (!a) throw new Error("Área inválida.");
}

export async function listTasks(userId: string, view: "open" | "done" = "open") {
  const statuses = view === "open" ? (["todo", "doing"] as const) : (["done"] as const);
  const roots = await db
    .select()
    .from(tasks)
    .where(
      and(eq(tasks.userId, userId), isNull(tasks.parentId), inArray(tasks.status, [...statuses])),
    )
    .orderBy(view === "done" ? desc(tasks.completedAt) : asc(tasks.position), asc(tasks.createdAt));
  if (roots.length === 0) return [] as TaskWithSubs[];
  const subs = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.userId, userId),
        inArray(
          tasks.parentId,
          roots.map((r) => r.id),
        ),
      ),
    )
    .orderBy(asc(tasks.position), asc(tasks.createdAt));
  const byParent = new Map<string, Task[]>();
  for (const s of subs)
    byParent.set(s.parentId ?? "", [...(byParent.get(s.parentId ?? "") ?? []), s]);
  return roots.map((r) => ({ ...r, subtasks: byParent.get(r.id) ?? [] }));
}

export async function getTask(userId: string, id: string) {
  const task = await db.query.tasks.findFirst({ where: mine(userId, id) });
  if (!task) return null;
  const subtasks = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.userId, userId), eq(tasks.parentId, id)))
    .orderBy(asc(tasks.position), asc(tasks.createdAt));
  const [spent] = await db
    .select({
      min: sql<number>`coalesce(sum(extract(epoch from (${taskSessions.endedAt} - ${taskSessions.startedAt})) / 60), 0)`,
    })
    .from(taskSessions)
    .where(
      and(
        eq(taskSessions.userId, userId),
        eq(taskSessions.taskId, id),
        isNotNull(taskSessions.endedAt),
      ),
    );
  return { ...task, subtasks, spentMin: Math.round(Number(spent?.min ?? 0)) };
}

export async function countDoneToday(userId: string, tz: string, today: ISODate) {
  const [r] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(tasks)
    .where(
      and(
        eq(tasks.userId, userId),
        eq(tasks.status, "done"),
        isNull(tasks.parentId),
        sql`(${tasks.completedAt} at time zone ${tz})::date = ${today}::date`,
      ),
    );
  return r?.n ?? 0;
}

const nextPosition = (userId: string) =>
  sql<number>`(select coalesce(max(${tasks.position}), 0) + 1 from ${tasks} where ${tasks.userId} = ${userId})`;

export async function createTask(
  userId: string,
  input: Partial<TaskInput> & { title: string },
  parentId: string | null = null,
) {
  await assertOwnArea(userId, input.areaId ?? null);
  const [row] = await db
    .insert(tasks)
    .values({
      userId,
      parentId,
      title: input.title,
      notes: input.notes ?? null,
      areaId: input.areaId ?? null,
      priority: input.priority ?? "normal",
      energy: input.energy ?? null,
      dueDate: input.dueDate ?? null,
      dueTime: input.dueTime ?? null,
      estimateMin: input.estimateMin ?? null,
      position: nextPosition(userId),
    })
    .returning();
  if (!row) throw new Error("Não foi possível criar a tarefa.");
  if (!parentId) await logEvent(userId, row.id, "created");
  return row;
}

export async function addSubtask(userId: string, parentId: string, title: string) {
  const parent = await db.query.tasks.findFirst({ where: mine(userId, parentId) });
  if (!parent || parent.parentId) throw new Error("Subtarefas só podem ter um nível.");
  return createTask(userId, { title, areaId: parent.areaId }, parentId);
}

export async function updateTask(userId: string, id: string, input: TaskInput) {
  await assertOwnArea(userId, input.areaId);
  await db
    .update(tasks)
    .set({
      title: input.title,
      notes: input.notes,
      areaId: input.areaId,
      priority: input.priority,
      energy: input.energy,
      dueDate: input.dueDate,
      dueTime: input.dueTime,
      estimateMin: input.estimateMin,
      updatedAt: new Date(),
    })
    .where(mine(userId, id));
}

export async function setDone(userId: string, id: string, done: boolean) {
  const [row] = await db
    .update(tasks)
    .set({
      status: done ? "done" : "todo",
      completedAt: done ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(mine(userId, id))
    .returning({ parentId: tasks.parentId });
  if (row && !row.parentId) await logEvent(userId, id, done ? "completed" : "reopened");
}

/** "Reorganizar" sem culpa: move o prazo ou solta a tarefa, registrando só o fato. */
export async function reschedule(userId: string, id: string, mode: RescheduleMode, today: ISODate) {
  const task = await db.query.tasks.findFirst({ where: mine(userId, id) });
  if (!task) return;
  if (mode === "drop") {
    await db
      .update(tasks)
      .set({ status: "dropped", focusDate: null, updatedAt: new Date() })
      .where(mine(userId, id));
    await logEvent(userId, id, "dropped", task.dueDate, null);
    return;
  }
  const to =
    mode === "today"
      ? today
      : mode === "tomorrow"
        ? addDays(today, 1)
        : mode === "nextweek"
          ? nextMonday(today)
          : null;
  await db
    .update(tasks)
    // "Hoje" já fixa a tarefa no foco; as demais opções a tiram do foco.
    .set({
      dueDate: to,
      focusDate: mode === "today" ? today : null,
      status: "todo",
      updatedAt: new Date(),
    })
    .where(mine(userId, id));
  await logEvent(userId, id, "postponed", task.dueDate, to);
}

export async function setFocus(userId: string, id: string, date: ISODate | null) {
  await db
    .update(tasks)
    .set({ focusDate: date, updatedAt: new Date() })
    .where(and(mine(userId, id), isOpenStatus));
}

export async function deleteTask(userId: string, id: string) {
  await db.delete(tasks).where(mine(userId, id));
}

// ---------- "Começar agora": sessões de concentração ----------

export const getOpenSession = (userId: string, taskId: string) =>
  db.query.taskSessions.findFirst({
    where: and(
      eq(taskSessions.userId, userId),
      eq(taskSessions.taskId, taskId),
      isNull(taskSessions.endedAt),
    ),
    orderBy: desc(taskSessions.startedAt),
  });

export async function startSession(
  userId: string,
  taskId: string,
  plannedMin: number,
  stepId: string | null,
) {
  const task = await db.query.tasks.findFirst({ where: mine(userId, taskId) });
  if (!task || task.parentId) throw new Error("Tarefa não encontrada.");
  const existing = await getOpenSession(userId, taskId);
  if (existing) return existing;
  const [row] = await db
    .insert(taskSessions)
    .values({ userId, taskId, stepId, plannedMin })
    .returning();
  await db
    .update(tasks)
    .set({ status: "doing", updatedAt: new Date() })
    .where(and(mine(userId, taskId), eq(tasks.status, "todo")));
  if (!row) throw new Error("Não foi possível iniciar.");
  return row;
}

export async function extendSession(userId: string, sessionId: string, extraMin: number) {
  await db
    .update(taskSessions)
    .set({ plannedMin: sql`${taskSessions.plannedMin} + ${extraMin}` })
    .where(
      and(
        eq(taskSessions.id, sessionId),
        eq(taskSessions.userId, userId),
        isNull(taskSessions.endedAt),
      ),
    );
}

export async function endSession(userId: string, sessionId: string, outcome: SessionOutcome) {
  const [s] = await db
    .update(taskSessions)
    .set({ endedAt: new Date(), outcome })
    .where(
      and(
        eq(taskSessions.id, sessionId),
        eq(taskSessions.userId, userId),
        isNull(taskSessions.endedAt),
      ),
    )
    .returning();
  if (!s) return;
  if (outcome === "done") await setDone(userId, s.stepId ?? s.taskId, true);
  if (outcome !== "done") {
    // pausar mantém a tarefa "em andamento"; parar a devolve à fila.
    await db
      .update(tasks)
      .set({ status: outcome === "paused" ? "doing" : "todo" })
      .where(and(mine(userId, s.taskId), isOpenStatus));
  }
}
