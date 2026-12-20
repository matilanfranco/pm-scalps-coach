import type { ContextTag, TradeEntry } from "@/lib/types";
import { groupStats, operableDir, type GroupStats } from "@/lib/tradeStats";
import { COLOR, ink, netColor, signed, tint, tone, type Hue, type ToneStyle } from "../theme";
import { WLB } from "../ui";

export const CONTEXT_TAG_HUE: Record<NonNullable<ContextTag>, Hue> = {
  "CONT-AM": "blue",
  "CONT-AM-SWEEP": "green",
  "REVERSAL-SWEEP": "amber",
  "REVERSAL-NO-SWEEP": "red",
};

export const contextTagTone = (tag: NonNullable<ContextTag>): ToneStyle =>
  tone(CONTEXT_TAG_HUE[tag], 0.06, 0.2);

function DirectionBox({ dir, stats }: { dir: "alcista" | "bajista"; stats: GroupStats }) {
  const hue = dir === "alcista" ? "green" : "red";
  return (
    <div style={{ padding: "8px 10px", borderRadius: 10, background: tint(hue, 0.07), border: `1px solid ${tint(hue, 0.18)}` }}>
      <div style={{ fontSize: 8, fontWeight: 800, color: tint(hue, 0.6), letterSpacing: "0.1em", marginBottom: 4 }}>
        {dir === "alcista" ? "▲ ALCISTA" : "▼ BAJISTA"}
      </div>
      {stats.total === 0 ? (
        <div style={{ fontSize: 10, color: ink(0.25) }}>—</div>
      ) : (
        <>
          <div style={{ fontSize: 16, fontWeight: 900, color: COLOR[hue] }}>{stats.winrate.toFixed(0)}%</div>
          <div style={{ fontSize: 9, color: ink(0.35), marginTop: 2 }}><WLB s={stats} showBE={false} /></div>
          <div style={{ fontSize: 10, fontWeight: 800, color: netColor(stats.netRR), marginTop: 2 }}>{signed(stats.netRR, 1)}R</div>
        </>
      )}
    </div>
  );
}

/** Stats de una categoría de contexto, con desglose por dirección operable. */
export function ScenarioCard({ tag, trades }: { tag: NonNullable<ContextTag>; trades: TradeEntry[] }) {
  const t = contextTagTone(tag);
  const box = { padding: "16px 18px", borderRadius: 14, border: `1px solid ${t.border}`, background: t.bg };
  const title = <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", color: t.color, marginBottom: 10 }}>{tag}</div>;

  if (trades.length === 0) {
    return (
      <div style={{ ...box, opacity: 0.4 }}>
        {title}
        <div style={{ fontSize: 13, color: ink(0.3) }}>Sin datos</div>
      </div>
    );
  }

  const total = groupStats(trades);
  const up = groupStats(trades.filter(x => operableDir(x) === "alcista"));
  const down = groupStats(trades.filter(x => operableDir(x) === "bajista"));

  return (
    <div style={box}>
      {title}
      <div style={{ fontSize: 26, fontWeight: 900, color: ink(0.95), lineHeight: 1 }}>{total.winrate.toFixed(0)}%</div>
      <div style={{ fontSize: 10, color: ink(0.35), marginTop: 4 }}><WLB s={total} /></div>
      <div style={{ fontSize: 12, fontWeight: 800, color: netColor(total.netRR), marginTop: 3, marginBottom: 14 }}>
        {signed(total.netRR, 1)}R net
      </div>
      <div style={{ height: 1, background: tint("gold", 0.1), marginBottom: 12 }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <DirectionBox dir="alcista" stats={up} />
        <DirectionBox dir="bajista" stats={down} />
      </div>
    </div>
  );
}
