import { Plus } from "lucide-react";
import Link from "next/link";
import { QuickAdd } from "@/components/quick-add";
import { TaskItem } from "@/components/task-item";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { dotClass } from "@/lib/areas";
import { todayIn } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { requireSession } from "@/server/auth/session";
import { listAreas } from "@/server/services/areas";
import { getUserTimezone, listTasks } from "@/server/services/tasks";

export const metadata = { title: "Tarefas" };

export default async function TarefasPage({
  searchParams,
}: {
  searchParams: Promise<{ ver?: string }>;
}) {
  const { user } = await requireSession();
  const view = (await searchParams).ver === "concluidas" ? "done" : "open";
  const today = todayIn(await getUserTimezone(user.id));
  const [list, areaList] = await Promise.all([listTasks(user.id, view), listAreas(user.id)]);

  const groups = [
    ...areaList.map((a) => ({ key: a.id, area: a, items: list.filter((t) => t.areaId === a.id) })),
    {
      key: "none",
      area: null,
      items: list.filter((t) => !t.areaId || !areaList.some((a) => a.id === t.areaId)),
    },
  ].filter((g) => g.items.length > 0);

  const tab = (v: "open" | "done", label: string, href: string) => (
    <Link
      href={href}
      aria-current={view === v ? "page" : undefined}
      className={cn(
        "rounded-control px-3 py-1.5 text-sm font-medium",
        view === v ? "bg-muted text-foreground" : "text-muted-foreground",
      )}
    >
      {label}
    </Link>
  );

  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Tarefas</h1>
        <Button asChild size="sm">
          <Link href="/tarefas/nova">
            <Plus aria-hidden="true" /> Nova
          </Link>
        </Button>
      </div>
      {view === "open" && <QuickAdd />}
      <div className="flex gap-1">
        {tab("open", "Abertas", "/tarefas")}
        {tab("done", "Concluídas", "/tarefas?ver=concluidas")}
      </div>
      {groups.length === 0 ? (
        <Card className="text-muted-foreground">
          {view === "open" ? "Nenhuma tarefa aberta. Respire." : "Nada concluído ainda."}
        </Card>
      ) : (
        groups.map((g) => (
          <section key={g.key} aria-label={g.area?.name ?? "Sem área"}>
            <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <span
                className={cn("size-2.5 rounded-full", dotClass(g.area?.color ?? "pedra"))}
                aria-hidden="true"
              />
              {g.area?.name ?? "Sem área"} · {g.items.length}
            </h2>
            <Card className="py-1">
              <ul className="divide-y divide-border">
                {g.items.map((t) => (
                  <TaskItem key={t.id} task={t} today={today} area={null} />
                ))}
              </ul>
            </Card>
          </section>
        ))
      )}
    </div>
  );
}
