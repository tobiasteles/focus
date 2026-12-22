"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { endSessionAction, extendSessionAction, startSessionAction } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Session = { id: string; startedAt: string; plannedMin: number };
const CHOICES = [5, 10, 15, 25];
const R = 54;
const C = 2 * Math.PI * R;

const fmt = (sec: number) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export function StartTimer(props: {
  taskId: string;
  stepId: string | null;
  stepTitle: string;
  hasSteps: boolean;
  remaining: number;
  defaultMin: number;
  session: Session | null;
}) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(props.session);
  const [minutes, setMinutes] = useState(
    CHOICES.includes(props.defaultMin) ? props.defaultMin : 15,
  );
  const [now, setNow] = useState<number | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!session) return;
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, [session]);

  const total = session ? session.plannedMin * 60 : minutes * 60;
  const elapsed = session && now ? (now - new Date(session.startedAt).getTime()) / 1000 : 0;
  const left = total - elapsed;
  const over = session !== null && now !== null && left <= 0;

  useEffect(() => {
    if (!session || now === null) return;
    document.title = `${over ? "Tempo!" : fmt(left)} · Focus`;
  }, [session, now, over, left]);

  function begin() {
    start(async () => {
      setSession(await startSessionAction(props.taskId, minutes, props.stepId));
    });
  }
  function end(outcome: "done" | "paused" | "stopped") {
    if (!session) return;
    const id = session.id;
    start(async () => {
      await endSessionAction(id, outcome);
      setSession(null);
      document.title = "Começar agora · Focus";
      if (outcome === "paused" || outcome === "stopped") router.push(`/tarefas/${props.taskId}`);
      else router.refresh();
    });
  }
  function more() {
    if (!session) return;
    const s = session;
    start(async () => {
      await extendSessionAction(s.id, 5);
      setSession({ ...s, plannedMin: s.plannedMin + 5 });
    });
  }

  const progress = session ? Math.min(1, Math.max(0, elapsed / total)) : 0;

  return (
    <section className="flex flex-col items-center gap-6 rounded-surface border border-border bg-surface px-6 py-8 text-center">
      <div>
        <p className="text-sm font-medium text-muted-foreground">
          {props.hasSteps ? "Próxima ação" : "Comece por aqui"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{props.stepTitle}</h1>
        {props.hasSteps && props.remaining > 1 && (
          <p className="mt-1 text-sm text-muted-foreground">
            Depois dela, faltam {props.remaining - 1}. Um passo de cada vez.
          </p>
        )}
      </div>

      <div className="relative grid size-44 place-items-center" role="timer" aria-live="off">
        <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={R} fill="none" strokeWidth="8" className="stroke-muted" />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            className={cn(
              "transition-[stroke-dashoffset] duration-1000 ease-linear",
              over ? "stroke-attention" : "stroke-primary",
            )}
          />
        </svg>
        <span className="text-4xl font-semibold tabular-nums">
          {session ? (now === null ? fmt(total) : over ? "Tempo!" : fmt(left)) : fmt(total)}
        </span>
      </div>

      {!session ? (
        <>
          <fieldset className="flex flex-wrap justify-center gap-2">
            <legend className="mb-2 text-sm text-muted-foreground">Por quanto tempo?</legend>
            {CHOICES.map((m) => (
              <Button
                key={m}
                type="button"
                variant={minutes === m ? "default" : "soft"}
                size="sm"
                aria-pressed={minutes === m}
                onClick={() => setMinutes(m)}
              >
                {m} min
              </Button>
            ))}
          </fieldset>
          <Button size="default" className="w-full max-w-xs" onClick={begin} disabled={pending}>
            Começar
          </Button>
        </>
      ) : (
        <div className="flex w-full max-w-xs flex-col gap-2">
          <Button onClick={() => end("done")} disabled={pending}>
            {props.stepId ? "Concluí este passo" : "Concluí a tarefa"}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="soft" onClick={more} disabled={pending}>
              +5 min
            </Button>
            <Button variant="soft" onClick={() => end("paused")} disabled={pending}>
              Pausar
            </Button>
          </div>
          <Button variant="ghost" size="sm" onClick={() => end("stopped")} disabled={pending}>
            Parar e reorganizar
          </Button>
        </div>
      )}
    </section>
  );
}
