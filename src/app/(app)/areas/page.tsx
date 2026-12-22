import { Archive, EyeOff } from "lucide-react";
import {
  archiveAreaAction,
  createAreaAction,
  renameAreaAction,
  toggleAreaAiAction,
} from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AREA_COLORS, dotClass } from "@/lib/areas";
import { cn } from "@/lib/utils";
import { requireSession } from "@/server/auth/session";
import { listAreas } from "@/server/services/areas";

export const metadata = { title: "Áreas" };

const COLOR_NAME: Record<string, string> = {
  musgo: "Musgo",
  ambar: "Âmbar",
  lago: "Lago",
  rosa: "Rosa",
  violeta: "Violeta",
  pedra: "Pedra",
};

export default async function AreasPage() {
  const { user } = await requireSession();
  const areas = await listAreas(user.id);
  return (
    <div className="flex flex-col gap-6 pt-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Áreas</h1>
        <p className="mt-1 text-muted-foreground">
          As partes da sua vida. Arquivar uma área não apaga as tarefas dela.
        </p>
      </div>

      <Card className="py-2">
        <ul className="divide-y divide-border">
          {areas.map((a) => (
            <li key={a.id} className="flex flex-col gap-2 py-3">
              <form action={renameAreaAction} className="flex items-center gap-3">
                <input type="hidden" name="id" value={a.id} />
                <span
                  className={cn("size-3 shrink-0 rounded-full", dotClass(a.color))}
                  aria-hidden="true"
                />
                <Input
                  name="name"
                  defaultValue={a.name}
                  maxLength={40}
                  aria-label={`Nome da área ${a.name}`}
                />
                <Button type="submit" variant="soft" size="sm">
                  Salvar
                </Button>
              </form>
              <div className="flex flex-wrap gap-2 pl-6">
                <form action={toggleAreaAiAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="excluded" value={String(!a.aiExcluded)} />
                  <Button type="submit" variant={a.aiExcluded ? "default" : "ghost"} size="sm">
                    <EyeOff aria-hidden="true" />
                    {a.aiExcluded ? "Oculta da IA" : "Ocultar da IA"}
                  </Button>
                </form>
                <form action={archiveAreaAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <Button type="submit" variant="ghost" size="sm">
                    <Archive aria-hidden="true" /> Arquivar
                  </Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Nova área</h2>
        <form action={createAreaAction} className="flex flex-col gap-4">
          <Input
            name="name"
            required
            maxLength={40}
            placeholder="Nome da área"
            aria-label="Nome da nova área"
          />
          <fieldset className="flex flex-wrap gap-3">
            <legend className="sr-only">Cor</legend>
            {AREA_COLORS.map((c, i) => (
              <label key={c} className="cursor-pointer">
                <input
                  type="radio"
                  name="color"
                  value={c}
                  defaultChecked={i === 0}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "block size-9 rounded-full ring-foreground ring-offset-2 ring-offset-surface peer-checked:ring-2 peer-focus-visible:ring-2",
                    dotClass(c),
                  )}
                />
                <span className="sr-only">{COLOR_NAME[c]}</span>
              </label>
            ))}
          </fieldset>
          <Button type="submit">Criar área</Button>
        </form>
      </Card>
    </div>
  );
}
