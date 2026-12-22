import { describe, expect, it } from "vitest";
import { addDays, diffDays, formatDue, nextMonday, todayIn } from "./dates";

describe("dates", () => {
  it("calcula 'hoje' no fuso do usuário", () => {
    expect(todayIn("America/Sao_Paulo", new Date("2026-12-21T01:30:00Z"))).toBe("2026-12-20");
    expect(todayIn("UTC", new Date("2026-12-21T01:30:00Z"))).toBe("2026-12-21");
  });
  it("soma dias atravessando mês e ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("diferença em dias", () => {
    expect(diffDays("2026-12-25", "2026-12-21")).toBe(4);
    expect(diffDays("2026-12-20", "2026-12-21")).toBe(-1);
  });
  it("próxima segunda é sempre futura", () => {
    expect(nextMonday("2026-12-21")).toBe("2026-12-28"); // segunda
    expect(nextMonday("2026-12-20")).toBe("2026-12-21"); // domingo
    expect(nextMonday("2026-12-26")).toBe("2026-12-28"); // sábado
  });
  it("rótulos neutros", () => {
    expect(formatDue("2026-12-21", "2026-12-21")).toBe("Hoje");
    expect(formatDue("2026-12-22", "2026-12-21")).toBe("Amanhã");
    expect(formatDue("2026-12-20", "2026-12-21")).toBe("Ontem");
  });
});
