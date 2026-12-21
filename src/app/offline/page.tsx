import { Logo } from "@/components/logo";

export const metadata = { title: "Sem conexão" };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 px-5">
      <Logo className="text-2xl" />
      <h1 className="text-xl font-semibold tracking-tight">Você está sem conexão</h1>
      <p className="text-muted-foreground">
        Assim que a internet voltar, o Focus continua de onde parou.
      </p>
    </main>
  );
}
