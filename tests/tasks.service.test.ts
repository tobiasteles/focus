import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Teste de integração: roda só com TEST_DATABASE_URL (banco já migrado).
const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("serviços de tarefas (Postgres)", () => {
  let svc: typeof import("@/server/services/tasks");
  let areaSvc: typeof import("@/server/services/areas");
  let sql: typeof import("@/server/db").sql;
  let db: typeof import("@/server/db").db;
  let schema: typeof import("@/server/db/schema");
  const userId = `u-${randomUUID()}`;
  const otherId = `u-${randomUUID()}`;
  const TODAY = "2026-12-21";

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.BETTER_AUTH_SECRET = "x".repeat(32);
    ({ db, sql } = await import("@/server/db"));
    schema = await import("@/server/db/schema");
    svc = await import("@/server/services/tasks");
    areaSvc = await import("@/server/services/areas");
    for (const id of [userId, otherId]) {
      await db.insert(schema.user).values({ id, name: id, email: `${id}@t.dev` });
    }
  });

  afterAll(async () => {
    if (!db) return;
    const { inArray } = await import("drizzle-orm");
    await db.delete(schema.user).where(inArray(schema.user.id, [userId, otherId]));
    await sql.end();
  });

  it("cria tarefa e subtarefas (só um nível) e isola por usuário", async () => {
    const t = await svc.createTask(userId, { title: "Estudar Física Moderna" });
    const s1 = await svc.addSubtask(userId, t.id, "Abrir o material");
    await svc.addSubtask(userId, t.id, "Escolher um tópico");
    await expect(svc.addSubtask(userId, s1.id, "neto")).rejects.toThrow();
    await expect(svc.addSubtask(otherId, t.id, "invasor")).rejects.toThrow();

    const full = await svc.getTask(userId, t.id);
    expect(full?.subtasks.map((s) => s.title)).toEqual(["Abrir o material", "Escolher um tópico"]);
    expect(await svc.getTask(otherId, t.id)).toBeNull();
    expect((await svc.listTasks(otherId)).length).toBe(0);
  });

  it("recusa área de outro usuário", async () => {
    const a = await areaSvc.createArea(otherId, "Alheia", "lago");
    expect(a).not.toBeNull();
    await expect(
      svc.createTask(userId, { title: "x", areaId: a?.id ?? randomUUID() }),
    ).rejects.toThrow("Área inválida");
  });

  it("reorganizar move o prazo e registra o fato, sem apagar nada", async () => {
    const t = await svc.createTask(userId, { title: "Entregar relatório", dueDate: "2026-12-18" });
    await svc.setFocus(userId, t.id, TODAY);
    await svc.reschedule(userId, t.id, "tomorrow", TODAY);
    const after = await svc.getTask(userId, t.id);
    expect(after?.dueDate).toBe("2026-12-22");
    expect(after?.focusDate).toBeNull();

    await svc.reschedule(userId, t.id, "today", TODAY);
    const todayRow = await svc.getTask(userId, t.id);
    expect([todayRow?.dueDate, todayRow?.focusDate]).toEqual([TODAY, TODAY]);

    await svc.reschedule(userId, t.id, "nextweek", TODAY);
    expect((await svc.getTask(userId, t.id))?.dueDate).toBe("2026-12-28");
    await svc.reschedule(userId, t.id, "none", TODAY);
    expect((await svc.getTask(userId, t.id))?.dueDate).toBeNull();

    const { eq } = await import("drizzle-orm");
    const ev = await db.select().from(schema.taskEvents).where(eq(schema.taskEvents.taskId, t.id));
    expect(ev.filter((e) => e.type === "postponed")).toHaveLength(4);
  });

  it("soltar tira a tarefa das abertas", async () => {
    const t = await svc.createTask(userId, { title: "Ideia antiga" });
    await svc.reschedule(userId, t.id, "drop", TODAY);
    expect((await svc.listTasks(userId)).some((x) => x.id === t.id)).toBe(false);
  });

  it("concluir e reabrir; contagem de concluídas hoje no fuso do usuário", async () => {
    const t = await svc.createTask(userId, { title: "Lavar a louça" });
    await svc.setDone(userId, t.id, true);
    const now = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    expect(await svc.countDoneToday(userId, "America/Sao_Paulo", now)).toBeGreaterThanOrEqual(1);
    await svc.setDone(userId, t.id, false);
    expect((await svc.getTask(userId, t.id))?.status).toBe("todo");
  });

  it("sessão: começar, estender e concluir o passo; mede o tempo realizado", async () => {
    const t = await svc.createTask(userId, { title: "Preparar aula" });
    const step = await svc.addSubtask(userId, t.id, "Abrir slides");
    const s = await svc.startSession(userId, t.id, 10, step.id);
    expect((await svc.startSession(userId, t.id, 10, step.id)).id).toBe(s.id); // idempotente
    await svc.extendSession(userId, s.id, 5);
    expect((await svc.getOpenSession(userId, t.id))?.plannedMin).toBe(15);
    expect((await svc.getTask(userId, t.id))?.status).toBe("doing");

    await svc.endSession(userId, s.id, "done");
    expect(await svc.getOpenSession(userId, t.id)).toBeUndefined();
    const after = await svc.getTask(userId, t.id);
    expect(after?.subtasks[0]?.status).toBe("done");
    expect(after?.status).toBe("doing"); // a tarefa-mãe continua em andamento
    expect(after?.spentMin).toBeGreaterThanOrEqual(0);
    await expect(svc.startSession(otherId, t.id, 5, null)).rejects.toThrow();
  });

  it("pausar mantém 'em andamento' e parar devolve à fila", async () => {
    const t = await svc.createTask(userId, { title: "Organizar a casa" });
    const s1 = await svc.startSession(userId, t.id, 5, null);
    await svc.endSession(userId, s1.id, "paused");
    expect((await svc.getTask(userId, t.id))?.status).toBe("doing");
    const s2 = await svc.startSession(userId, t.id, 5, null);
    await svc.endSession(userId, s2.id, "stopped");
    expect((await svc.getTask(userId, t.id))?.status).toBe("todo");
  });
});
