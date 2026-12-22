import { describe, expect, it } from "vitest";
import { type FocusTask, needsReorganizing, pickFocus, quickTasks, score } from "./focus";

const TODAY = "2026-12-21";
let n = 0;
const t = (o: Partial<FocusTask> = {}): FocusTask => ({
  id: `t${++n}`,
  status: "todo",
  priority: "normal",
  dueDate: null,
  estimateMin: null,
  focusDate: null,
  position: n,
  ...o,
});

describe("focus", () => {
  it("prazo de hoje e prioridade alta pesam mais que tarefa sem data", () => {
    expect(score(t({ dueDate: TODAY }), TODAY)).toBeGreaterThan(score(t(), TODAY));
    expect(score(t({ priority: "high" }), TODAY)).toBeGreaterThan(score(t(), TODAY));
  });

  it("fixadas vêm primeiro e as sugestões só preenchem as vagas restantes", () => {
    const pinned = t({ focusDate: TODAY });
    const urgent = t({ dueDate: TODAY, priority: "high" });
    const meh = t();
    const other = t({ dueDate: "2026-12-23" });
    const r = pickFocus([meh, other, urgent, pinned], TODAY);
    expect(r.pinned.map((x) => x.id)).toEqual([pinned.id]);
    expect(r.suggested.map((x) => x.id)).toEqual([urgent.id, other.id]);
  });

  it("prazo vencido não vira sugestão, mas pode ser fixado pelo usuário", () => {
    const late = t({ dueDate: "2026-12-18", priority: "high" });
    expect(pickFocus([late], TODAY).suggested).toEqual([]);
    const pinnedLate = { ...late, focusDate: TODAY };
    expect(pickFocus([pinnedLate], TODAY).pinned).toHaveLength(1);
  });

  it("nunca sugere concluídas nem soltas", () => {
    const r = pickFocus([t({ status: "done" }), t({ status: "dropped" })], TODAY);
    expect(r.suggested).toEqual([]);
  });

  it("não corta fixadas acima do limite: a escolha é do usuário", () => {
    const four = [1, 2, 3, 4].map(() => t({ focusDate: TODAY }));
    const r = pickFocus(four, TODAY);
    expect(r.pinned).toHaveLength(4);
    expect(r.suggested).toEqual([]);
  });

  it("separa o que precisa ser reorganizado e as tarefas rápidas", () => {
    const late = t({ dueDate: "2026-12-18" });
    const quick = t({ estimateMin: 10 });
    const long = t({ estimateMin: 60 });
    expect(needsReorganizing([late, quick, long], TODAY).map((x) => x.id)).toEqual([late.id]);
    expect(quickTasks([late, quick, long], TODAY, new Set()).map((x) => x.id)).toEqual([quick.id]);
    expect(quickTasks([quick], TODAY, new Set([quick.id]))).toEqual([]);
  });
});
