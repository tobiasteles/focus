import { Check, Trash2, X } from "lucide-react";
import { notFound } from "next/navigation";
import { addSubtask, removeSubtask, removeTask, toggleDone } from "@/app/(app)/actions";
import { RescheduleBar, StartLink } from "@/components/task-actions";
import { TaskForm } from "@/components/task-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { requireSession } from "@/server/auth/session";
import { listAreas } from "@/server/services/areas";
import { getTask } from "@/server/services/tasks";

export const metadata = { title: "Tarefa" };

export default async function TarefaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erro?: string; salvo?: string }>;
}) {
  const { user } = await requireSession();
  const { id } = await params;
  const isUuid = /^[0-9a-f-]{36}$/i.test(id);
  const [task, areas, sp] = await Promise.all([
    isUuid ? getTask(user.id, id) : null,
    listAreas(user.id),
    searchParams,
  ]);
  if (!task || task.parentId) notFound();
  const done = task.status === "done";

  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Tarefa</h1>
        {sp.salvo && <p className="text-sm text-primary">Salvo.</p>}
      </div>

      {!done && (
        <div className="flex flex-wrap gap-2">
          <StartLink id={task.id} />
          <form action={toggleDone}>
            <input type="hidden" name="id" value={task.id} />
            <input type="hidden" name="done" value="true" />
            <Button type="submit" variant="soft" size="sm">
              <Check aria-hidden="true" /> Concluir
            </Button>
          </form>
        </div>
      )}
      {done && (
        <form action={toggleDone}>
          <input type="hidden" name="id" value={task.id} />
          <input type="hidden" name="done" value="false" />
          <Button type="submit" variant="soft" size="sm">
            Reabrir
          </Button>
        </form>
      )}

      <Card>
        <TaskForm task={task} areas={areas} error={sp.erro} />
      </Card>

      <Card>
        <h2 className="mb-1 text-lg font-semibold">Passos</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Quebre em ações pequenas. No "Começar agora" você vê um passo de cada vez.
        </p>
        <ul className="divide-y divide-border">
          {task.subtasks.map((s) => (
            <li key={s.id} className="flex items-center gap-1 py-1">
              <form action={toggleDone}>
                <input type="hidden" name="id" value={s.id} />
                <input type="hidden" name="done" value={String(s.status !== "done")} />
                <button
                  type="submit"
                  aria-label={`${s.status === "done" ? "Reabrir" : "Concluir"}: ${s.title}`}
                  className="grid size-11 place-items-center"
                >
                  <span
                    className={cn(
                      "grid size-5 place-items-center rounded-full border-2",
                      s.status === "done"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border",
                    )}
                  >
                    {s.status === "done" && <Check className="size-3" aria-hidden="true" />}
                  </span>
                </button>
              </form>
              <span
                className={cn(
                  "flex-1",
                  s.status === "done" && "text-muted-foreground line-through",
                )}
              >
                {s.title}
              </span>
              <form action={removeSubtask}>
                <input type="hidden" name="id" value={s.id} />
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remover: ${s.title}`}
                >
                  <X />
                </Button>
              </form>
            </li>
          ))}
        </ul>
        <form action={addSubtask} className="mt-3 flex gap-2">
          <input type="hidden" name="parentId" value={task.id} />
          <Input
            name="title"
            required
            maxLength={200}
            autoComplete="off"
            placeholder="Próximo passo pequeno"
            aria-label="Novo passo"
          />
          <Button type="submit" variant="soft">
            Adicionar
          </Button>
        </form>
      </Card>

      {(task.estimateMin || task.spentMin > 0) && (
        <p className="text-sm text-muted-foreground">
          {task.estimateMin ? `Estimado: ${task.estimateMin} min. ` : ""}
          {task.spentMin > 0 ? `Realizado em sessões: ${task.spentMin} min.` : ""}
        </p>
      )}

      {!done && (
        <section aria-label="Reorganizar">
          <h2 className="text-sm font-semibold text-muted-foreground">Reorganizar</h2>
          <RescheduleBar id={task.id} />
        </section>
      )}

      <form action={removeTask}>
        <input type="hidden" name="id" value={task.id} />
        <Button type="submit" variant="ghost" size="sm" className="text-danger">
          <Trash2 aria-hidden="true" /> Excluir tarefa
        </Button>
      </form>
    </div>
  );
}
