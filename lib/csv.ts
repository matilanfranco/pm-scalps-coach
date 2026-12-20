// lib/csv.ts
// Exportación de trades a CSV, pensada para analizarlos fuera de la app
// (Excel, Google Sheets, pandas, o pegándolos en un LLM).

import type { TradeEntry } from "./types";
import { formatYMD, outcomeKey } from "./helpers";

type Column = { header: string; value: (t: TradeEntry) => unknown };

const yesNo = (v: boolean | null | undefined) => (v === true ? "si" : v === false ? "no" : "");

export const CSV_COLUMNS: Column[] = [
  { header: "id", value: t => t.id },
  { header: "date", value: t => formatYMD(t.createdAt) },
  { header: "time", value: t => t.tradeTime },
  { header: "instrument", value: t => t.instrument },
  { header: "side", value: t => t.tradeSide },
  { header: "outcome", value: t => outcomeKey(t) },
  { header: "rr", value: t => t.rr },
  { header: "plan", value: t => t.followedPlan },
  { header: "setup", value: t => t.setupTag },
  // Contexto de sesión
  { header: "context_tag", value: t => t.contextTag },
  { header: "htf_aligned", value: t => yesNo(t.htfAligned) },
  { header: "htf_struct", value: t => t.htfStruct },
  { header: "am_dir", value: t => t.amDir },
  { header: "am_sweep_nivel", value: t => t.amSweepNivel },
  { header: "am_reac", value: t => t.amReac },
  { header: "pm_sweep_nivel", value: t => t.pmSweepNivel },
  { header: "pm_reac", value: t => t.pmReac },
  { header: "m15_struct", value: t => t.m15Struct },
  { header: "cisd_dir", value: t => t.cisdDir },
  // Confluencias
  { header: "smt_structural", value: t => yesNo(t.smtStructural) },
  { header: "smt_entry", value: t => yesNo(t.smtEntry) },
  { header: "amd_presented", value: t => yesNo(t.amdPresented) },
  { header: "confirmation_candle", value: t => t.confirmationCandle },
  // Nota
  { header: "note", value: t => t.note },
];

/** Escapa un valor según RFC 4180: siempre entre comillas, comillas internas duplicadas. */
export function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  return `"${s.replace(/"/g, '""')}"`;
}

export function tradesToCSV(trades: TradeEntry[]): string {
  const header = CSV_COLUMNS.map(c => c.header).join(",");
  const rows = trades.map(t => CSV_COLUMNS.map(c => csvCell(c.value(t))).join(","));
  return [header, ...rows].join("\n");
}

/** Dispara la descarga en el navegador. El BOM hace que Excel respete los acentos. */
export function downloadCSV(trades: TradeEntry[], filename: string): void {
  const blob = new Blob(["\uFEFF" + tradesToCSV(trades)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
