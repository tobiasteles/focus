import {
  type AnyPgColumn,
  date,
  index,
  integer,
  pgTable,
  text,
  time,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { Priority, Status } from "@/lib/focus";
import { areas } from "./app";
import { user } from "./auth";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export type Energy = "low" | "medium" | "high";

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    areaId: uuid("area_id").references(() => areas.id, { onDelete: "set null" }),
    /** Subtarefas apontam para a tarefa-mãe (apenas um nível). */
    parentId: uuid("parent_id").references((): AnyPgColumn => tasks.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    notes: text("notes"),
    priority: text("priority").$type<Priority>().notNull().default("normal"),
    /** Energia que a tarefa exige (usada no Modo Baixa Energia). */
    energy: text("energy").$type<Energy>(),
    status: text("status").$type<Status>().notNull().default("todo"),
    dueDate: date("due_date", { mode: "string" }),
    dueTime: time("due_time"),
    estimateMin: integer("estimate_min"),
    /** Dia em que o usuário fixou a tarefa como "foco". */
    focusDate: date("focus_date", { mode: "string" }),
    position: integer("position").notNull().default(0),
    completedAt: ts("completed_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("tasks_user_status_due_idx").on(t.userId, t.status, t.dueDate),
    index("tasks_parent_idx").on(t.parentId),
  ],
);

export type TaskEventType = "created" | "completed" | "reopened" | "postponed" | "dropped";

/** Histórico neutro: base para "o que costuma ser adiado" (Etapa 9), sem julgamento. */
export const taskEvents = pgTable(
  "task_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    taskId: uuid("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    type: text("type").$type<TaskEventType>().notNull(),
    fromDate: date("from_date", { mode: "string" }),
    toDate: date("to_date", { mode: "string" }),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("task_events_task_idx").on(t.taskId)],
);

export type SessionOutcome = "done" | "paused" | "stopped";

/** Blocos de concentração do "Começar agora": base de "estimado vs. realizado". */
export const taskSessions = pgTable(
  "task_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    taskId: uuid("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    /** Subtarefa trabalhada nesta sessão, quando houver. */
    stepId: uuid("step_id").references(() => tasks.id, { onDelete: "set null" }),
    plannedMin: integer("planned_min").notNull(),
    startedAt: ts("started_at").notNull().defaultNow(),
    endedAt: ts("ended_at"),
    outcome: text("outcome").$type<SessionOutcome>(),
  },
  (t) => [index("task_sessions_task_idx").on(t.taskId)],
);
