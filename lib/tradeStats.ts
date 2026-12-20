// lib/tradeStats.ts
// Cálculos puros sobre listas de trades. Sin React, sin I/O: fáciles de testear.

import type { TradeEntry } from "./types";
import { outcomeKey } from "./helpers";

// ─── Días de la semana ────────────────────────────

export const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** Día hábil en español, o null si cae sábado/domingo. */
export function weekdayEs(ms: number): Weekday | null {
  const d = new Date(ms).getDay();
  return d >= 1 && d <= 5 ? WEEKDAYS[d - 1] : null;
}

// ─── RR ───────────────────────────────────────────

/** RR numérico del trade, o null si no hay un número válido. */
export function safeRR(t: Pick<TradeEntry, "rr">): number | null {
  return typeof t.rr === "number" && Number.isFinite(t.rr) ? t.rr : null;
}

/** RR que aporta el trade al neto: RR del win, -1 en loss, 0 en BE/desconocido. */
export function realizedRR(t: TradeEntry): number {
  const k = outcomeKey(t);
  if (k === "win") return safeRR(t) ?? 0;
  if (k === "loss") return -1;
  return 0;
}

// ─── Estadísticas de un grupo ─────────────────────

export type GroupStats = {
  total: number;
  wins: number;
  losses: number;
  be: number;
  /** % de wins sobre (wins + losses). BE no cuenta. */
  winrate: number;
  /** Suma de RR de los wins menos 1R por cada loss. */
  netRR: number;
  /** Promedio de RR en wins que tienen RR cargado. */
  avgWinRR: number;
};

export function groupStats(trades: TradeEntry[]): GroupStats {
  let wins = 0;
  let losses = 0;
  let be = 0;
  const winRRs: number[] = [];

  for (const t of trades) {
    const k = outcomeKey(t);
    if (k === "win") {
      wins++;
      const rr = safeRR(t);
      if (rr !== null) winRRs.push(rr);
    } else if (k === "loss") {
      losses++;
    } else if (k === "be") {
      be++;
    }
  }

  const sumWinRR = winRRs.reduce((a, b) => a + b, 0);
  const decided = wins + losses;

  return {
    total: trades.length,
    wins,
    losses,
    be,
    winrate: decided > 0 ? (wins / decided) * 100 : 0,
    netRR: sumWinRR - losses,
    avgWinRR: winRRs.length ? sumWinRR / winRRs.length : 0,
  };
}

// ─── Escenario (dirección operable) ───────────────

export type Direction = "alcista" | "bajista";

/**
 * Dirección operable del trade, por precedencia: CISD M15 > estructura M15 > dirección AM.
 * Misma regla que usa `computeContextTag` en journalLogic.
 */
export function operableDir(t: TradeEntry): Direction | null {
  if (t.cisdDir) return t.cisdDir;
  if (t.m15Struct) return t.m15Struct;
  if (t.amDir && t.amDir !== "sin-dir") return t.amDir;
  return null;
}

/** true si el trade tiene categoría y se tomó en contra de la dirección operable. */
export function isAgainstScenario(t: TradeEntry): boolean {
  if (!t.contextTag) return false;
  const dir = operableDir(t);
  if (!dir) return false;
  return (t.tradeSide === "BUY") !== (dir === "alcista");
}

// ─── Agrupación semanal ───────────────────────────

function localYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Clave YYYY-MM-DD del lunes de la semana del timestamp (hora local). */
export function weekKey(ms: number): string {
  const d = new Date(ms);
  const dow = d.getDay() === 0 ? 7 : d.getDay(); // lunes = 1 … domingo = 7
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (dow - 1));
  return localYMD(monday);
}

export type WeekSummary = {
  key: string;
  trades: TradeEntry[];
  stats: GroupStats;
  offPlan: number;
  bestWin: TradeEntry | null;
};

/** Agrupa por semana (lunes a domingo), de la más reciente a la más vieja. */
export function groupByWeek(trades: TradeEntry[]): WeekSummary[] {
  const map = new Map<string, TradeEntry[]>();
  for (const t of trades) {
    const k = weekKey(t.createdAt);
    const list = map.get(k);
    if (list) list.push(t);
    else map.set(k, [t]);
  }

  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, ts]) => {
      const wins = ts.filter(t => outcomeKey(t) === "win" && (safeRR(t) ?? 0) > 0);
      const bestWin = wins.reduce<TradeEntry | null>(
        (best, t) => (best === null || (safeRR(t) ?? 0) > (safeRR(best) ?? 0) ? t : best),
        null,
      );
      return {
        key,
        trades: ts,
        stats: groupStats(ts),
        offPlan: ts.filter(t => t.followedPlan === "no").length,
        bestWin,
      };
    });
}

// ─── Curva de equity ──────────────────────────────

export type EquityPoint = { index: number; cumRR: number; trade: TradeEntry | null };

/**
 * RR acumulado trade a trade (orden cronológico). Arranca en (0, 0).
 * Ignora trades sin resultado.
 */
export function equityCurve(trades: TradeEntry[]): EquityPoint[] {
  const closed = trades
    .filter(t => outcomeKey(t) !== "unknown" && t.createdAt)
    .sort((a, b) => a.createdAt - b.createdAt);

  if (closed.length === 0) return [];

  const points: EquityPoint[] = [{ index: 0, cumRR: 0, trade: null }];
  let cum = 0;
  closed.forEach((t, i) => {
    cum += realizedRR(t);
    points.push({ index: i + 1, cumRR: cum, trade: t });
  });
  return points;
}
