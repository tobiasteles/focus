import { addDays, diffDays, type ISODate } from "./dates";

export type Priority = "low" | "normal" | "high";
export type Status = "todo" | "doing" | "done" | "dropped";

export type FocusTask = {
  id: string;
  status: Status;
  priority: Priority;
  dueDate: ISODate | null;
  estimateMin: number | null;
  focusDate: ISODate | null;
  position: number;
};

export const FOCUS_LIMIT = 3;
export const QUICK_MAX_MIN = 15;

export const isOpen = (t: Pick<FocusTask, "status">) => t.status === "todo" || t.status === "doing";

/** Pontuação só para ORDENAR sugestões; nunca vira cobrança para o usuário. */
export function score(t: FocusTask, today: ISODate): number {
  let s = 0;
  if (t.dueDate) {
    const d = diffDays(t.dueDate, today);
    if (d < 0) s += 55;
    else if (d === 0) s += 60;
    else if (d === 1) s += 40;
    else if (d <= 7) s += 25;
  }
  s += t.priority === "high" ? 30 : t.priority === "normal" ? 10 : 0;
  if (t.status === "doing") s += 15;
  if (t.estimateMin !== null && t.estimateMin <= 30) s += 5;
  return s;
}

/** Fixadas pelo usuário primeiro; o resto das vagas é preenchido com sugestões. */
export function pickFocus<T extends FocusTask>(tasks: T[], today: ISODate, limit = FOCUS_LIMIT) {
  const open = tasks.filter(isOpen);
  const pinned = open.filter((t) => t.focusDate === today).sort((a, b) => a.position - b.position);
  const slots = Math.max(0, limit - pinned.length);
  const suggested = open
    // Prazo vencido pede uma decisão (reorganizar), então não entra como sugestão automática.
    .filter((t) => t.focusDate !== today && !(t.dueDate !== null && t.dueDate < today))
    .map((t) => ({ t, s: score(t, today) }))
    .sort((a, b) => b.s - a.s || a.t.position - b.t.position)
    .slice(0, slots)
    .map((x) => x.t);
  return { pinned, suggested };
}

/** Passou do prazo: vai para "Para reorganizar", nunca para uma lista de culpa. */
export const needsReorganizing = <T extends FocusTask>(tasks: T[], today: ISODate) =>
  tasks.filter((t) => isOpen(t) && t.dueDate !== null && t.dueDate < today);

export const quickTasks = <T extends FocusTask>(tasks: T[], today: ISODate, exclude: Set<string>) =>
  tasks
    .filter(
      (t) =>
        isOpen(t) &&
        !exclude.has(t.id) &&
        t.estimateMin !== null &&
        t.estimateMin <= QUICK_MAX_MIN &&
        (t.dueDate === null || t.dueDate <= addDays(today, 1)),
    )
    .sort((a, b) => (a.estimateMin ?? 0) - (b.estimateMin ?? 0));

export const upcoming = <T extends FocusTask>(tasks: T[], today: ISODate, days = 7) =>
  tasks
    .filter(
      (t) =>
        isOpen(t) && t.dueDate !== null && t.dueDate > today && t.dueDate <= addDays(today, days),
    )
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
