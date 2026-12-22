import { QuickAdd } from "@/components/quick-add";
import { FocusToggle, RescheduleBar, StartLink } from "@/components/task-actions";
import { TaskItem } from "@/components/task-item";
import { Card } from "@/components/ui/card";
import { todayIn } from "@/lib/dates";
import { needsReorganizing, pickFocus, quickTasks, upcoming } from "@/lib/focus";
import { greeting, hourIn } from "@/lib/greeting";
import { requireSession } from "@/server/auth/session";
import { listAreas } from "@/server/services/areas";
import { countDoneToday, getUserTimezone, listTasks } from "@/server/services/tasks";

export const metadata = { title: "Hoje" };

export default async function HojePage() {
  const { user } = await requireSession();
  const tz = await getUserTimezone(user.id);
  const today = todayIn(tz);
  const [open, areaList, doneToday] = await Promise.all([
    listTasks(user.id),
    listAreas(user.id),
    countDoneToday(user.id, tz, today),
  ]);
  const areaOf = (id: string | null) => areaList.find((a) => a.id === id);

  const { pinned, suggested } = pickFocus(open, today);
  const shown = new Set([...pinned, ...suggested].map((t) => t.id));
  const reorg = needsReorganizing(open, today).filter((t) => !shown.has(t.id));
  const reorgIds = new Set(reorg.map((t) => t.id));
  const quick = quickTasks(open, today, new Set([...shown, ...reorgIds])).slice(0, 5);
  const soon = upcoming(open, today)
    .filter((t) => !shown.has(t.id))
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-8 pt-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          {greeting(hourIn(tz))}, {user.name.split(" ")[0]}.
        </h1>
        <p className="mt-1 text-muted-foreground">
          {doneToday > 0
            ? `${doneToday} ${doneToday === 1 ? "tarefa concluída" : "tarefas concluídas"} hoje.`
            : "Escolha por onde começar. Pouca coisa por vez."}
        </p>
      </div>

      <QuickAdd />

      <section aria-labelledby="foco">
        <h2 id="foco" className="mb-2 text-lg font-semibold">
          Foco de hoje
        </h2>
        {pinned.length + suggested.length === 0 ? (
          <Card className="text-muted-foreground">
            {open.length === 0
              ? "Anote a primeira coisa acima. Pode ser bagunçado: você organiza depois."
              : "Nada para destacar agora."}
          </Card>
        ) : (
          <Card className="py-2">
            <ul className="divide-y divide-border">
              {pinned.map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  today={today}
                  area={areaOf(t.areaId)}
                  actions={
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StartLink id={t.id} />
                      <FocusToggle id={t.id} pin={false} label="Tirar do foco" />
                    </div>
                  }
                />
              ))}
              {suggested.map((t) => (
                <TaskItem
                  key={t.id}
                  task={t}
                  today={today}
                  area={areaOf(t.areaId)}
                  actions={
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                        Sugestão
                      </span>
                      <FocusToggle id={t.id} pin label="Fixar" />
                      <StartLink id={t.id} />
                    </div>
                  }
                />
              ))}
            </ul>
          </Card>
        )}
      </section>

      {reorg.length > 0 && (
        <details className="group rounded-surface border border-attention/30 bg-attention-soft p-4">
          <summary className="cursor-pointer list-none font-semibold text-attention">
            Para reorganizar ({reorg.length})
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              Prazos que passaram. Escolha o que fazer com cada um.
            </span>
          </summary>
          <ul className="mt-2 divide-y divide-attention/20">
            {reorg.map((t) => (
              <TaskItem
                key={t.id}
                task={t}
                today={today}
                area={areaOf(t.areaId)}
                actions={<RescheduleBar id={t.id} />}
              />
            ))}
          </ul>
        </details>
      )}

      {quick.length > 0 && (
        <details className="rounded-surface border border-border bg-surface p-4">
          <summary className="cursor-pointer list-none font-semibold">
            Rápidas, até 15 min ({quick.length})
          </summary>
          <ul className="mt-2 divide-y divide-border">
            {quick.map((t) => (
              <TaskItem key={t.id} task={t} today={today} area={areaOf(t.areaId)} />
            ))}
          </ul>
        </details>
      )}

      {soon.length > 0 && (
        <details className="rounded-surface border border-border bg-surface p-4">
          <summary className="cursor-pointer list-none font-semibold">
            Próximos prazos ({soon.length})
          </summary>
          <ul className="mt-2 divide-y divide-border">
            {soon.map((t) => (
              <TaskItem key={t.id} task={t} today={today} area={areaOf(t.areaId)} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
