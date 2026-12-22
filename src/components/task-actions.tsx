import { Play } from "lucide-react";
import Link from "next/link";
import { rescheduleTask, setFocus } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";

const MODES = [
  { mode: "today", label: "Hoje" },
  { mode: "tomorrow", label: "Amanhã" },
  { mode: "nextweek", label: "Semana que vem" },
  { mode: "none", label: "Sem data" },
  { mode: "drop", label: "Soltar" },
] as const;

/** Reorganizar sem culpa: cada opção é um toque e nenhuma é "fracasso". */
export function RescheduleBar({ id }: { id: string }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {MODES.map(({ mode, label }) => (
        <form key={mode} action={rescheduleTask}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="mode" value={mode} />
          <Button type="submit" variant="soft" size="sm">
            {label}
          </Button>
        </form>
      ))}
    </div>
  );
}

export function StartLink({ id }: { id: string }) {
  return (
    <Button asChild size="sm">
      <Link href={`/tarefas/${id}/comecar`}>
        <Play aria-hidden="true" /> Começar agora
      </Link>
    </Button>
  );
}

export function FocusToggle({ id, pin, label }: { id: string; pin: boolean; label: string }) {
  return (
    <form action={setFocus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="pin" value={String(pin)} />
      <Button type="submit" variant={pin ? "soft" : "ghost"} size="sm">
        {label}
      </Button>
    </form>
  );
}
