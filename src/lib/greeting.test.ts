import { describe, expect, it } from "vitest";
import { greeting, hourIn } from "./greeting";

describe("greeting", () => {
  it("escolhe a saudação pela hora", () => {
    expect(greeting(5)).toBe("Bom dia");
    expect(greeting(11)).toBe("Bom dia");
    expect(greeting(12)).toBe("Boa tarde");
    expect(greeting(17)).toBe("Boa tarde");
    expect(greeting(18)).toBe("Boa noite");
    expect(greeting(3)).toBe("Boa noite");
  });

  it("converte a hora para o fuso informado", () => {
    expect(hourIn("America/Sao_Paulo", new Date("2026-12-20T15:00:00Z"))).toBe(12);
  });
});
