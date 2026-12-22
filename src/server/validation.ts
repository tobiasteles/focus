import { z } from "zod";

/** Campos de formulário vazios viram null. */
const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const optional = <T extends z.ZodType>(s: T) => z.preprocess(blank, s.nullable().default(null));

export const taskInput = z.object({
  title: z.string().trim().min(1, "Dê um título à tarefa.").max(200),
  notes: optional(z.string().trim().max(4000)),
  areaId: optional(z.uuid()),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
  energy: optional(z.enum(["low", "medium", "high"])),
  dueDate: optional(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  dueTime: optional(z.string().regex(/^\d{2}:\d{2}$/)),
  estimateMin: optional(z.coerce.number().int().min(1).max(1440)),
});
export type TaskInput = z.infer<typeof taskInput>;

export const areaName = z.string().trim().min(1).max(40);
export const rescheduleMode = z.enum(["today", "tomorrow", "nextweek", "none", "drop"]);
export type RescheduleMode = z.infer<typeof rescheduleMode>;
export const sessionMinutes = z.number().int().min(1).max(180);
