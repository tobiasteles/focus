import { TaskForm } from "@/components/task-form";
import { Card } from "@/components/ui/card";
import { requireSession } from "@/server/auth/session";
import { listAreas } from "@/server/services/areas";

export const metadata = { title: "Nova tarefa" };

export default async function NovaTarefaPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { user } = await requireSession();
  const [areas, sp] = await Promise.all([listAreas(user.id), searchParams]);
  return (
    <div className="flex flex-col gap-4 pt-4">
      <h1 className="text-2xl font-semibold tracking-tight">Nova tarefa</h1>
      <Card>
        <TaskForm areas={areas} error={sp.erro} />
      </Card>
    </div>
  );
}
