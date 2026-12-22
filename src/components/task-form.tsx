import { saveTask } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Task } from "@/server/services/tasks";

type AreaOpt = { id: string; name: string };

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

export function TaskForm({
  task,
  areas,
  error,
}: {
  task?: Task;
  areas: AreaOpt[];
  error?: string;
}) {
  return (
    <form action={saveTask} className="flex flex-col gap-4">
      {task && <input type="hidden" name="id" value={task.id} />}
      <Field label="O que precisa ser feito?" htmlFor="title">
        <Input id="title" name="title" required maxLength={200} defaultValue={task?.title} />
      </Field>
      <Field label="Observações" htmlFor="notes">
        <Textarea id="notes" name="notes" maxLength={4000} defaultValue={task?.notes ?? ""} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Área" htmlFor="areaId">
          <Select id="areaId" name="areaId" defaultValue={task?.areaId ?? ""}>
            <option value="">Sem área</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Prioridade" htmlFor="priority">
          <Select id="priority" name="priority" defaultValue={task?.priority ?? "normal"}>
            <option value="low">Baixa</option>
            <option value="normal">Normal</option>
            <option value="high">Alta</option>
          </Select>
        </Field>
        <Field label="Prazo" htmlFor="dueDate">
          <Input id="dueDate" name="dueDate" type="date" defaultValue={task?.dueDate ?? ""} />
        </Field>
        <Field label="Horário" htmlFor="dueTime">
          <Input
            id="dueTime"
            name="dueTime"
            type="time"
            defaultValue={task?.dueTime?.slice(0, 5) ?? ""}
          />
        </Field>
        <Field label="Tempo estimado (min)" htmlFor="estimateMin">
          <Input
            id="estimateMin"
            name="estimateMin"
            type="number"
            min={1}
            max={1440}
            inputMode="numeric"
            defaultValue={task?.estimateMin ?? ""}
          />
        </Field>
        <Field label="Energia que exige" htmlFor="energy">
          <Select id="energy" name="energy" defaultValue={task?.energy ?? ""}>
            <option value="">Não definida</option>
            <option value="low">Baixa</option>
            <option value="medium">Média</option>
            <option value="high">Alta</option>
          </Select>
        </Field>
      </div>
      <p role="alert" aria-live="polite" className="min-h-5 text-sm text-danger">
        {error}
      </p>
      <Button type="submit">{task ? "Salvar" : "Criar tarefa"}</Button>
    </form>
  );
}
