// Primitivas visuales reutilizadas en todo el historial.

import type { CSSProperties, ReactNode } from "react";
import type { GroupStats } from "@/lib/tradeStats";
import type { SetupTag, TradeEntry } from "@/lib/types";
import { outcomeKey } from "@/lib/helpers";
import { COLOR, NEUTRAL, ink, netColor, outcomeTone, signed, tint, tone, winrateColor, type ToneStyle } from "./theme";

// ─── Texto ────────────────────────────────────────

export function SectionLabel({ children, color = ink(0.28), style }: {
  children: ReactNode; color?: string; style?: CSSProperties;
}) {
  return (
    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.18em", color, marginBottom: 8, ...style }}>
      {children}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div style={{ color: ink(0.3), fontSize: 12, padding: "20px 0" }}>{children}</div>;
}

// ─── Tags ─────────────────────────────────────────

export function Tag({ children, color = NEUTRAL.color, bg = NEUTRAL.bg, border = NEUTRAL.border }: {
  children: ReactNode; color?: string; bg?: string; border?: string;
}) {
  return (
    <span style={{
      height: 24, padding: "0 10px", display: "inline-flex", alignItems: "center",
      borderRadius: 999, border: `1px solid ${border}`, background: bg,
      fontSize: 11, fontWeight: 700, color, whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}

const ToneTag = ({ t, children }: { t: ToneStyle; children: ReactNode }) => (
  <Tag color={t.color} bg={t.bg} border={t.border}>{children}</Tag>
);

/** RR con color: negativo en rojo, BE en ámbar, positivo en verde. */
export function RRTag({ trade }: { trade: TradeEntry }) {
  const k = outcomeKey(trade);
  if (k === "loss") {
    const rr = trade.rr != null && trade.rr < 0 ? `${trade.rr.toFixed(2)}R` : "-1R";
    return <ToneTag t={tone("red")}>{rr}</ToneTag>;
  }
  if (k === "be") return <ToneTag t={tone("amber")}>0R</ToneTag>;
  if (trade.rr != null) return <ToneTag t={tone("green")}>{signed(trade.rr)}R</ToneTag>;
  return null;
}

export function SideTag({ side }: { side: TradeEntry["tradeSide"] }) {
  return <ToneTag t={tone(side === "BUY" ? "blue" : "red", 0.1, 0.35)}>{side}</ToneTag>;
}

const OUTCOME_LABEL = { win: "✅ Win", loss: "❌ Loss", be: "◻︎ BE", unknown: "—" } as const;
export const OUTCOME_ICON = { win: "✅", loss: "❌", be: "◻︎", unknown: "—" } as const;

export function OutcomeTag({ trade }: { trade: TradeEntry }) {
  const k = outcomeKey(trade);
  return <ToneTag t={outcomeTone(k)}>{OUTCOME_LABEL[k]}</ToneTag>;
}

export function PlanTag({ followed }: { followed: TradeEntry["followedPlan"] }) {
  return followed === "yes"
    ? <ToneTag t={tone("green")}>Sí</ToneTag>
    : <ToneTag t={tone("red")}>No</ToneTag>;
}

export function setupLabel(s: SetupTag): string | null {
  if (s === "A") return "Setup A";
  if (s === "B") return "Setup B";
  if (s === "none") return "Sin setup";
  return null;
}

// ─── Bloques de estadísticas ──────────────────────

/** Caja chica "LABEL / valor" usada en el resumen semanal. */
export function MiniStat({ label, children, hue }: { label: string; children: ReactNode; hue?: "green" | "red" }) {
  return (
    <div style={{
      padding: "6px 10px", borderRadius: 8,
      background: hue ? tint(hue, 0.08) : "rgba(0,0,0,0.2)",
      border: `1px solid ${hue ? tint(hue, 0.2) : tint("gold", 0.1)}`,
    }}>
      <div style={{ fontSize: 9, fontWeight: 800, color: hue ? tint(hue, 0.6) : ink(0.28), marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 900, color: hue ? COLOR[hue] : ink(0.7) }}>{children}</div>
    </div>
  );
}

/** "3W · 2L · 1BE" */
export function WLB({ s, showBE = true }: { s: GroupStats; showBE?: boolean }) {
  return <>{s.wins}W · {s.losses}L{showBE ? ` · ${s.be}BE` : ""}</>;
}

/**
 * Card estándar de estadísticas de un grupo: winrate grande, W/L/BE y RR neto.
 * Se usa para BUY/SELL, NQ/ES, alineación HTF, SMT, etc.
 */
export function StatsCard({ label, desc, stats, t, wrColored = false }: {
  label: string;
  desc?: string;
  stats: GroupStats;
  t: ToneStyle;
  /** Pinta el winrate según su valor (verde/ámbar/rojo). */
  wrColored?: boolean;
}) {
  return (
    <div style={{ padding: "12px 14px", borderRadius: 12, border: `1px solid ${t.border}`, background: t.bg }}>
      <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", color: t.color, marginBottom: desc ? 2 : 6 }}>{label}</div>
      {desc && <div style={{ fontSize: 9, color: ink(0.25), marginBottom: 8 }}>{desc}</div>}
      {stats.total === 0 ? (
        <div style={{ fontSize: 12, color: ink(0.25) }}>Sin datos</div>
      ) : (
        <>
          <div style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.1, color: wrColored ? winrateColor(stats.winrate) : ink(0.9) }}>
            {stats.winrate.toFixed(0)}%
          </div>
          <div style={{ fontSize: 10, color: ink(0.35), marginTop: 3 }}>
            <WLB s={stats} /> · {stats.total} trades
          </div>
          <div style={{ fontSize: 11, fontWeight: 800, color: netColor(stats.netRR), marginTop: 3 }}>
            {signed(stats.netRR, 1)}R net
          </div>
        </>
      )}
    </div>
  );
}

/** Versión compacta (solo winrate y W/L) para horario y día de semana. */
export function CompactStat({ label, stats, footer }: { label: string; stats: GroupStats; footer?: ReactNode }) {
  return (
    <div style={{
      padding: "8px 12px", borderRadius: 10, minWidth: 65, textAlign: "center",
      border: `1px solid ${tint("gold", 0.1)}`, background: "rgba(0,0,0,0.13)",
    }}>
      <div style={{ fontSize: 9, fontWeight: 800, color: ink(0.3), marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 900, color: winrateColor(stats.winrate) }}>{stats.winrate.toFixed(0)}%</div>
      <div style={{ fontSize: 9, color: ink(0.28), marginTop: 2 }}>
        {footer ?? <>{stats.wins}W {stats.losses}L</>}
      </div>
    </div>
  );
}
