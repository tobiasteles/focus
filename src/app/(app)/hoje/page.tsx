import { eq } from "drizzle-orm";
import { greeting, hourIn } from "@/lib/greeting";
import { requireSession } from "@/server/auth/session";
import { db } from "@/server/db";
import { userSettings } from "@/server/db/schema";

export const metadata = { title: "Hoje" };

export default async function HojePage() {
  const { user } = await requireSession();
  const settings = await db.query.userSettings.findFirst({
    where: eq(userSettings.userId, user.id),
  });
  const tz = settings?.timezone ?? "America/Sao_Paulo";
  const first = user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-2 pt-6">
      <h1 className="text-3xl font-semibold tracking-tight">
        {greeting(hourIn(tz))}, {first}.
      </h1>
      <p className="text-lg text-muted-foreground">
        Nada por aqui ainda. Em breve, é daqui que você vai ver o que importa hoje.
      </p>
    </div>
  );
}
