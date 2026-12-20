import type { TradeEntry } from "@/lib/types";

let seq = 0;

/** Trade mínimo válido; cada test pisa solo lo que le importa. */
export function makeTrade(overrides: Partial<TradeEntry> = {}): TradeEntry {
  seq += 1;
  return {
    id: `t${seq}`,
    createdAt: new Date(2026, 2, 10, 14, 30).getTime(), // martes 10/03/2026 14:30
    instrument: "NQ",
    liqTaken: "unknown",
    takenLevels: [],
    lastTaken: null,
    reaction: "unclear",
    pendingLevels: [],
    hasFvg: "skip",
    biasShown: "WAIT",
    marketState: "WAIT",
    invalidationHappened: "unknown",
    invalidationKind: null,
    m15Imbalance: null,
    m15Confirmed: null,
    suggestedTargets: [],
    amDir: null,
    amSweepNivel: null,
    amReac: null,
    htfStruct: null,
    pmSweepNivel: null,
    pmReac: null,
    m15Struct: null,
    cisdDir: null,
    contextTag: null,
    htfAligned: null,
    helped: false,
    tradeTaken: "yes",
    tradeTime: "14:30",
    tradeSide: "BUY",
    followedPlan: "yes",
    rr: null,
    setupTag: "unknown",
    outcome: "unknown",
    note: "",
    ...overrides,
  };
}

export const win = (rr: number, o: Partial<TradeEntry> = {}) => makeTrade({ outcome: "win", rr, ...o });
export const loss = (o: Partial<TradeEntry> = {}) => makeTrade({ outcome: "loss", rr: -1, ...o });
export const be = (o: Partial<TradeEntry> = {}) => makeTrade({ outcome: "be", rr: 0, ...o });

/** Timestamp local (hora NY en los tests). Mes 1-12. */
export const at = (y: number, m: number, d: number, hh = 14, mm = 0) => new Date(y, m - 1, d, hh, mm).getTime();
