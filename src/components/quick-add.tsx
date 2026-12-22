import { quickAddTask } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function QuickAdd({ placeholder = "Anote algo e aperte Enter" }: { placeholder?: string }) {
  return (
    <form action={quickAddTask} className="flex gap-2">
      <Input
        name="title"
        required
        maxLength={200}
        autoComplete="off"
        placeholder={placeholder}
        aria-label="Nova tarefa"
      />
      <Button type="submit">Anotar</Button>
    </form>
  );
}
