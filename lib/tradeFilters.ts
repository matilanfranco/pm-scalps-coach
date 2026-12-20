// lib/tradeFilters.ts
// Filtros del historial: estado, aplicación y (de)serialización a query string.

import type { ContextTag, OutcomeDb, TradeEntry, TradeSide } from "./types";
import { CONTEXT_TAGS } from "./types";
import { endOfDayMs, outcomeKey, startOfDayMs } from "./helpers";
import { WEEKDAYS, weekdayEs, type Weekday } from "./tradeStats";

export type OutcomeFilter = "all" | OutcomeDb;
export type SideFilter = "all" | TradeSide;
export type WeekdayFilter = "ALL" | Weekday;
export type ContextFilter = "all" | NonNullable<ContextTag>;
export type SmtFilter = "all" | "smt_structural" | "smt_entry" | "smt_both";
export type SetupFilter = "all" | "A" | "B";

export type HistoryFilters = {
  outcome: OutcomeFilter;
  side: SideFilter;
  weekday: WeekdayFilter;
  context: ContextFilter;
  smt: SmtFilter;
  setup: SetupFilter;
  /** YYYY-MM-DD inclusive */
  from: string;
  /** YYYY-MM-DD inclusive */
  to: string;
  q: string;
};

export const DEFAULT_FILTERS: HistoryFilters = {
  outcome: "all",
  side: "all",
  weekday: "ALL",
  context: "all",
  smt: "all",
  setup: "all",
  from: "",
  to: "",
  q: "",
};

/** Aplica los filtros y devuelve los trades del más nuevo al más viejo. */
export function filterTrades(trades: TradeEntry[], f: HistoryFilters): TradeEntry[] {
  const q = f.q.trim().toLowerCase();
  const fromMs = f.from ? startOfDayMs(f.from) : null;
  const toMs = f.to ? endOfDayMs(f.to) : null;

  return trades
    .filter(t => {
      if (fromMs !== null && t.createdAt < fromMs) return false;
      if (toMs !== null && t.createdAt > toMs) return false;
      if (f.weekday !== "ALL" && weekdayEs(t.createdAt) !== f.weekday) return false;
      if (f.outcome !== "all" && outcomeKey(t) !== f.outcome) return false;
      if (f.side !== "all" && t.tradeSide !== f.side) return false;
      if (f.context !== "all" && t.contextTag !== f.context) return false;
      if ((f.smt === "smt_structural" || f.smt === "smt_both") && !t.smtStructural) return false;
      if ((f.smt === "smt_entry" || f.smt === "smt_both") && !t.smtEntry) return false;
      if (f.setup !== "all" && t.setupTag !== f.setup) return false;
      if (q) {
        const haystack = [t.note, t.instrument, t.setupTag, t.tradeSide].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

// ─── Query string ─────────────────────────────────

const PARAM_KEYS: Record<keyof HistoryFilters, string> = {
  outcome: "outcome",
  side: "side",
  weekday: "day",
  context: "ctx",
  smt: "smt",
  setup: "setup",
  from: "from",
  to: "to",
  q: "q",
};

const ALLOWED: Partial<Record<keyof HistoryFilters, readonly string[]>> = {
  outcome: ["all", "win", "loss", "be", "unknown"],
  side: ["all", "BUY", "SELL"],
  weekday: ["ALL", ...WEEKDAYS],
  context: ["all", ...CONTEXT_TAGS],
  smt: ["all", "smt_structural", "smt_entry", "smt_both"],
  setup: ["all", "A", "B"],
};

/** Solo incluye los filtros que difieren del default (URLs cortas). */
export function filtersToParams(f: HistoryFilters, page = 1): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of Object.keys(PARAM_KEYS) as (keyof HistoryFilters)[]) {
    if (f[key] !== DEFAULT_FILTERS[key]) params.set(PARAM_KEYS[key], f[key]);
  }
  if (page > 1) params.set("p", String(page));
  return params;
}

/** Lee filtros de la URL; valores inválidos caen al default. */
export function filtersFromParams(params: Pick<URLSearchParams, "get"> | null): HistoryFilters {
  const result: HistoryFilters = { ...DEFAULT_FILTERS };
  if (!params) return result;
  for (const key of Object.keys(PARAM_KEYS) as (keyof HistoryFilters)[]) {
    const raw = params.get(PARAM_KEYS[key]);
    if (raw == null) continue;
    const allowed = ALLOWED[key];
    if (allowed && !allowed.includes(raw)) continue;
    (result as Record<keyof HistoryFilters, string>)[key] = raw;
  }
  return result;
}
