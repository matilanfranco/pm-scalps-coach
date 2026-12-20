import { useState } from "react";
import type { TradeEntry } from "@/lib/types";
import { card, pill } from "./theme";
import { EquityCurve } from "./EquityCurve";
import { WeeklySummary } from "./WeeklySummary";
import { ContextStats } from "./stats/ContextStats";

type View = "weekly" | "equity" | "context";

const VIEWS: { id: View; label: string }[] = [
  { id: "weekly", label: "Resumen semanal" },
  { id: "equity", label: "Curva de equity" },
  { id: "context", label: "Stats por contexto" },
];

/**
 * Paneles plegables de análisis.
 * Resumen semanal y equity usan todos los trades; stats por contexto respeta los filtros.
 */
export function AnalyticsPanel({ allTrades, filteredTrades }: { allTrades: TradeEntry[]; filteredTrades: TradeEntry[] }) {
  const [view, setView] = useState<View | null>(null);

  return (
    <>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        {VIEWS.map(v => {
          const open = view === v.id;
          return (
            <button key={v.id} onClick={() => setView(open ? null : v.id)} aria-expanded={open} style={pill(open, "amber")}>
              {open ? "▲" : "▼"} {v.label}
            </button>
          );
        })}
      </div>

      {view && (
        <div style={{ ...card, marginBottom: 12 }}>
          {view === "weekly" && <WeeklySummary trades={allTrades} />}
          {view === "equity" && <EquityCurve trades={allTrades} />}
          {view === "context" && <ContextStats trades={filteredTrades} />}
        </div>
      )}
    </>
  );
}
