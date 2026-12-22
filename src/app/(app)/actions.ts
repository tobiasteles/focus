"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AREA_COLORS, type AreaColor } from "@/lib/areas";
import { todayIn } from "@/lib/dates";
import { requireSession } from "@/server/auth/session";
import type { SessionOutcome } from "@/server/db/schema";
import * as areaSvc from "@/server/services/areas";
import * as svc from "@/server/services/tasks";
import { areaName, rescheduleMode, sessionMinutes, taskInput } from "@/server/validation";

const uid = async () => (await requireSession()).user.id;
const str = (f: FormData, k: string) => String(f.get(k) ?? "");
const refresh = () => revalidatePath("/", "layout");

export async function quickAddTask(formData: FormData) {
  const userId = await uid();
  const title = str(formData, "title").trim();
  if (!title) return;
  await svc.createTask(userId, { title: title.slice(0, 200) });
  refresh();
}

export async function saveTask(formData: FormData) {
  const userId = await uid();
  const parsed = taskInput.safeParse(Object.fromEntries(formData));
  const id = str(formData, "id");
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Confira os campos.";
    redirect(`${id ? `/tarefas/${id}` : "/tarefas/nova"}?erro=${encodeURIComponent(msg)}`);
  }
  if (id) {
    await svc.updateTask(userId, id, parsed.data);
    refresh();
    redirect(`/tarefas/${id}?salvo=1`);
  }
  const created = await svc.createTask(userId, parsed.data);
  refresh();
  redirect(`/tarefas/${created.id}`);
}

export async function toggleDone(formData: FormData) {
  const userId = await uid();
  await svc.setDone(userId, str(formData, "id"), str(formData, "done") === "true");
  refresh();
}

export async function rescheduleTask(formData: FormData) {
  const userId = await uid();
  const mode = rescheduleMode.parse(str(formData, "mode"));
  const today = todayIn(await svc.getUserTimezone(userId));
  await svc.reschedule(userId, str(formData, "id"), mode, today);
  refresh();
}

export async function setFocus(formData: FormData) {
  const userId = await uid();
  const today = todayIn(await svc.getUserTimezone(userId));
  await svc.setFocus(userId, str(formData, "id"), str(formData, "pin") === "true" ? today : null);
  refresh();
}

export async function removeTask(formData: FormData) {
  await svc.deleteTask(await uid(), str(formData, "id"));
  refresh();
  redirect("/tarefas");
}

export async function addSubtask(formData: FormData) {
  const title = str(formData, "title").trim();
  const parentId = str(formData, "parentId");
  if (title) await svc.addSubtask(await uid(), parentId, title.slice(0, 200));
  refresh();
}

export async function removeSubtask(formData: FormData) {
  await svc.deleteTask(await uid(), str(formData, "id"));
  refresh();
}

// --- "Começar agora" (chamadas pelo cronômetro, no cliente) ---

export async function startSessionAction(taskId: string, minutes: number, stepId: string | null) {
  const s = await svc.startSession(await uid(), taskId, sessionMinutes.parse(minutes), stepId);
  return { id: s.id, startedAt: s.startedAt.toISOString(), plannedMin: s.plannedMin };
}

export async function extendSessionAction(sessionId: string, extraMin: number) {
  await svc.extendSession(await uid(), sessionId, sessionMinutes.parse(extraMin));
}

export async function endSessionAction(sessionId: string, outcome: SessionOutcome) {
  await svc.endSession(await uid(), sessionId, outcome);
  refresh();
}

// --- Áreas ---

export async function createAreaAction(formData: FormData) {
  const name = areaName.safeParse(str(formData, "name"));
  const color = str(formData, "color") as AreaColor;
  if (!name.success || !AREA_COLORS.includes(color)) return;
  await areaSvc.createArea(await uid(), name.data, color);
  refresh();
}

export async function renameAreaAction(formData: FormData) {
  const name = areaName.safeParse(str(formData, "name"));
  if (!name.success) return;
  await areaSvc.renameArea(await uid(), str(formData, "id"), name.data);
  refresh();
}

export async function toggleAreaAiAction(formData: FormData) {
  await areaSvc.setAreaAiExcluded(
    await uid(),
    str(formData, "id"),
    str(formData, "excluded") === "true",
  );
  refresh();
}

export async function archiveAreaAction(formData: FormData) {
  await areaSvc.archiveArea(await uid(), str(formData, "id"));
  refresh();
}
