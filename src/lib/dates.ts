/** Datas "de calendário" (sem hora) trafegam como "YYYY-MM-DD" no fuso do usuário. */
export type ISODate = string;

const DAY = 86_400_000;
const toUTC = (iso: ISODate) => {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export function todayIn(timeZone: string, now = new Date()): ISODate {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(iso: ISODate, n: number): ISODate {
  return new Date(toUTC(iso) + n * DAY).toISOString().slice(0, 10);
}

/** a - b, em dias. */
export function diffDays(a: ISODate, b: ISODate): number {
  return Math.round((toUTC(a) - toUTC(b)) / DAY);
}

/** Próxima segunda-feira (sempre no futuro). */
export function nextMonday(iso: ISODate): ISODate {
  const dow = new Date(toUTC(iso)).getUTCDay();
  return addDays(iso, (8 - dow) % 7 || 7);
}

/** Rótulo curto e neutro: "Hoje", "Amanhã" ou "ter., 23 de dez.". */
export function formatDue(due: ISODate, today: ISODate): string {
  const d = diffDays(due, today);
  if (d === 0) return "Hoje";
  if (d === 1) return "Amanhã";
  if (d === -1) return "Ontem";
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(toUTC(due)));
}
