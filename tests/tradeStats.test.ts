import { describe, expect, it } from "vitest";
import {
  equityCurve, groupByWeek, groupStats, isAgainstScenario, operableDir, safeRR, weekKey, weekdayEs,
} from "@/lib/tradeStats";
import { at, be, loss, makeTrade, win } from "./factory";

describe("safeRR", () => {
  it("devuelve el número si es válido", () => {
    expect(safeRR({ rr: 2.5 })).toBe(2.5);
    expect(safeRR({ rr: -1 })).toBe(-1);
  });

  it("devuelve null si falta o no es finito", () => {
    expect(safeRR({ rr: null })).toBeNull();
    expect(safeRR({ rr: NaN })).toBeNull();
  });
});

describe("weekdayEs", () => {
  it("mapea días hábiles", () => {
    expect(weekdayEs(at(2026, 3, 9))).toBe("Lunes");
    expect(weekdayEs(at(2026, 3, 13))).toBe("Viernes");
  });

  it("el fin de semana es null", () => {
    expect(weekdayEs(at(2026, 3, 14))).toBeNull();
    expect(weekdayEs(at(2026, 3, 15))).toBeNull();
  });
});

describe("groupStats", () => {
  it("cuenta resultados y calcula winrate / net / avg win", () => {
    const s = groupStats([win(2), win(4), loss(), be(), makeTrade()]);
    expect(s).toMatchObject({ total: 5, wins: 2, losses: 1, be: 1, netRR: 5, avgWinRR: 3 });
    expect(s.winrate).toBeCloseTo((2 / 3) * 100);
  });

  it("un win sin RR cuenta como win pero no suma RR ni baja el promedio", () => {
    const s = groupStats([win(3), makeTrade({ outcome: "win", rr: null })]);
    expect(s.wins).toBe(2);
    expect(s.netRR).toBe(3);
    expect(s.avgWinRR).toBe(3);
  });

  it("grupo vacío → todo en cero", () => {
    expect(groupStats([])).toMatchObject({ total: 0, winrate: 0, netRR: 0, avgWinRR: 0 });
  });
});

describe("operableDir", () => {
  it("CISD tiene prioridad sobre M15 y AM", () => {
    expect(operableDir(makeTrade({ amDir: "alcista", m15Struct: "alcista", cisdDir: "bajista" }))).toBe("bajista");
  });

  it("sin CISD manda la estructura M15", () => {
    expect(operableDir(makeTrade({ amDir: "alcista", m15Struct: "bajista" }))).toBe("bajista");
  });

  it("si solo hay AM, usa la AM", () => {
    expect(operableDir(makeTrade({ amDir: "alcista" }))).toBe("alcista");
  });

  it("AM sin dirección no define nada", () => {
    expect(operableDir(makeTrade({ amDir: "sin-dir" }))).toBeNull();
  });
});

describe("isAgainstScenario", () => {
  it("BUY con dirección bajista es contra escenario", () => {
    expect(isAgainstScenario(makeTrade({ contextTag: "CONT-AM", cisdDir: "bajista", tradeSide: "BUY" }))).toBe(true);
  });

  it("SELL con dirección bajista es a favor", () => {
    expect(isAgainstScenario(makeTrade({ contextTag: "CONT-AM", cisdDir: "bajista", tradeSide: "SELL" }))).toBe(false);
  });

  it("sin categoría nunca cuenta como contra", () => {
    expect(isAgainstScenario(makeTrade({ cisdDir: "bajista", tradeSide: "BUY" }))).toBe(false);
  });
});

describe("weekKey", () => {
  it("cualquier día de la semana apunta a su lunes", () => {
    expect(weekKey(at(2026, 3, 9))).toBe("2026-03-09"); // lunes
    expect(weekKey(at(2026, 3, 12))).toBe("2026-03-09"); // jueves
  });

  it("el domingo pertenece a la semana que empezó el lunes anterior", () => {
    expect(weekKey(at(2026, 3, 15))).toBe("2026-03-09");
  });

  it("cruza bien el cambio de mes", () => {
    expect(weekKey(at(2026, 4, 2))).toBe("2026-03-30");
  });
});

describe("groupByWeek", () => {
  const trades = [
    win(2, { createdAt: at(2026, 3, 10) }),
    win(5, { createdAt: at(2026, 3, 11), followedPlan: "no" }),
    loss({ createdAt: at(2026, 3, 17) }),
  ];

  it("agrupa por semana, la más reciente primero", () => {
    const weeks = groupByWeek(trades);
    expect(weeks.map(w => w.key)).toEqual(["2026-03-16", "2026-03-09"]);
    expect(weeks[1].trades).toHaveLength(2);
  });

  it("calcula stats, trades fuera de plan y mejor trade por semana", () => {
    const week = groupByWeek(trades)[1];
    expect(week.stats.netRR).toBe(7);
    expect(week.offPlan).toBe(1);
    expect(week.bestWin?.rr).toBe(5);
  });

  it("una semana sin wins no tiene mejor trade", () => {
    expect(groupByWeek(trades)[0].bestWin).toBeNull();
  });
});

describe("equityCurve", () => {
  it("acumula RR en orden cronológico arrancando en 0", () => {
    const pts = equityCurve([
      loss({ createdAt: at(2026, 3, 11) }),
      win(3, { createdAt: at(2026, 3, 10) }),
      be({ createdAt: at(2026, 3, 12) }),
    ]);
    expect(pts.map(p => p.cumRR)).toEqual([0, 3, 2, 2]);
    expect(pts.map(p => p.index)).toEqual([0, 1, 2, 3]);
  });

  it("ignora trades sin resultado", () => {
    expect(equityCurve([makeTrade(), win(2)])).toHaveLength(2);
  });

  it("sin trades cerrados no hay curva", () => {
    expect(equityCurve([makeTrade()])).toEqual([]);
  });
});
