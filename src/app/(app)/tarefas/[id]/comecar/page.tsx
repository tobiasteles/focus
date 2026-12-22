import Link from "next/link";
import { notFound } from "next/navigation";
import { StartTimer } from "@/components/start-timer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/server/auth/session";
import { getOpenSession, getTask } from "@/server/services/tasks";

export const metadata = { title: "Começar agora" };

export default async function ComecarPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireSession();
  const { id } = await params;
  const task = /^[0-9a-f-]{36}$/i.test(id) ? await getTask(user.id, id) : null;
  if (!task || task.parentId) notFound();

  const open = task.subtasks.filter((s) => s.status !== "done");
  const step = open[0] ?? null;
  const session = task.status === "done" ? null : await getOpenSession(user.id, task.id);

  if (task.status === "done" || (task.subtasks.length > 0 && !step)) {
    return (
      <Card className="mt-4 flex flex-col items-start gap-4">
        <h1 className="text-xl font-semibold tracking-tight">
          {task.status === "done" ? "Esta tarefa está concluída." : "Todos os passos estão feitos."}
        </h1>
        <Button asChild variant="soft">
          <Link href={`/tarefas/${task.id}`}>Voltar para a tarefa</Link>
        </Button>
      </Card>
    );
  }

  const remaining = open.length;
  return (
    <div className="flex flex-col gap-4 pt-4">
      <Link href={`/tarefas/${task.id}`} className="text-sm text-muted-foreground">
        ← {task.title}
      </Link>
      <StartTimer
        taskId={task.id}
        stepId={step?.id ?? null}
        stepTitle={step?.title ?? task.title}
        hasSteps={task.subtasks.length > 0}
        remaining={remaining}
        defaultMin={Math.min(task.estimateMin ?? 15, 25)}
        session={
          session
            ? {
                id: session.id,
                startedAt: session.startedAt.toISOString(),
                plannedMin: session.plannedMin,
              }
            : null
        }
      />
    </div>
  );
}
