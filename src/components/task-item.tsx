import { Check, Clock, ListTree } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { toggleDone } from "@/app/(app)/actions";
import { dotClass } from "@/lib/areas";
import { formatDue } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Task, TaskWithSubs } from "@/server/services/tasks";

type Area = { name: string; color: string } | null | undefined;

export function TaskItem({
  task,
  today,
  area,
  actions,
}: {
  task: TaskWithSubs | (Task & { subtasks?: Task[] });
  today: string;
  area?: Area;
  actions?: ReactNode;
}) {
  const done = task.status === "done";
  const subs = task.subtasks ?? [];
  const subsDone = subs.filter((s) => s.status === "done").length;
  return (
    <li className="flex items-start gap-1 py-2.5">
      <form action={toggleDone}>
        <input type="hidden" name="id" value={task.id} />
        <input type="hidden" name="done" value={String(!done)} />
        <button
          type="submit"
          aria-label={done ? `Reabrir: ${task.title}` : `Concluir: ${task.title}`}
          className="-my-1 -ml-1 grid size-11 place-items-center"
        >
          <span
            className={cn(
              "grid size-6 place-items-center rounded-full border-2 transition-colors",
              done ? "border-primary bg-primary text-primary-foreground" : "border-border",
            )}
          >
            {done && <Check className="size-3.5" aria-hidden="true" />}
          </span>
        </button>
      </form>
      <div className="min-w-0 flex-1 pt-1.5">
        <Link
          href={`/tarefas/${task.id}`}
          className={cn("block font-medium", done && "text-muted-foreground line-through")}
        >
          {task.title}
        </Link>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground">
          {area && (
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn("size-2 rounded-full", dotClass(area.color))}
                aria-hidden="true"
              />
              {area.name}
            </span>
          )}
          {task.dueDate && (
            <span>
              {formatDue(task.dueDate, today)}
              {task.dueTime ? ` · ${task.dueTime.slice(0, 5)}` : ""}
            </span>
          )}
          {task.estimateMin && (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {task.estimateMin} min
            </span>
          )}
          {subs.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <ListTree className="size-3.5" aria-hidden="true" />
              {subsDone}/{subs.length}
            </span>
          )}
        </p>
        {actions}
      </div>
    </li>
  );
}
