import { describe, expect, it } from "vitest";
import { computeKPIs, normalizeOutcome } from "@/lib/helpers";
import { be, loss, makeTrade, win } from "./factory";

describe("normalizeOutcome", () => {
  it("acepta los valores de la base tal cual", () => {
    expect(normalizeOutcome("win")).toBe("win");
    expect(normalizeOutcome("loss")).toBe("loss");
    expect(normalizeOutcome("be")).toBe("be");
  });

  it("traduce los valores legacy del formulario", () => {
    expect(normalizeOutcome("PROFIT")).toBe("win");
    expect(normalizeOutcome("STOP")).toBe("loss");
    expect(normalizeOutcome("BE")).toBe("be");
  });

  it("cualquier otra cosa es unknown", () => {
    expect(normalizeOutcome(undefined)).toBe("unknown");
    expect(normalizeOutcome("???")).toBe("unknown");
  });
});

describe("computeKPIs", () => {
  it("devuelve ceros sin trades", () => {
    const k = computeKPIs([]);
    expect(k.total).toBe(0);
    expect(k.winrate).toBe(0);
    expect(k.netRR).toBe(0);
    expect(k.profitFactor).toBe(0);
  });

  it("calcula winrate ignorando los BE", () => {
    const k = computeKPIs([win(2), win(3), loss(), be()]);
    expect(k.winCount).toBe(2);
    expect(k.lossCount).toBe(1);
    expect(k.beCount).toBe(1);
    expect(k.winrate).toBeCloseTo((2 / 3) * 100);
  });

  it("net RR = suma de wins − 1R por loss", () => {
    const k = computeKPIs([win(2), win(3), loss(), be()]);
    expect(k.netRR).toBe(4);
    expect(k.avgRR).toBe(1); // 4R / 4 trades cerrados
  });

  it("profit factor = ganancia / pérdida", () => {
    expect(computeKPIs([win(3), loss(), loss()]).profitFactor).toBe(1.5);
  });

  it("profit factor es infinito si no hubo pérdidas", () => {
    expect(computeKPIs([win(2)]).profitFactor).toBe(Infinity);
  });

  it("expectancy combina probabilidad y tamaño medio de win/loss", () => {
    // 50% wins de 3R, 50% losses de -1R → 0.5·3 + 0.5·(−1) = 1
    expect(computeKPIs([win(3), loss()]).expectancy).toBe(1);
  });

  it("excluye trades no tomados", () => {
    const k = computeKPIs([win(2), makeTrade({ tradeTaken: "no", outcome: "loss" })]);
    expect(k.total).toBe(1);
    expect(k.lossCount).toBe(0);
  });

  it("calcula las mejores rachas", () => {
    const k = computeKPIs([win(1), win(1), win(1), loss(), loss(), win(1)]);
    expect(k.bestWinStreak).toBe(3);
    expect(k.bestLossStreak).toBe(2);
  });

  it("un BE corta la racha", () => {
    expect(computeKPIs([win(1), be(), win(1)]).bestWinStreak).toBe(1);
  });
});
