import type { ReactNode } from "react";
import type { TradeEntry } from "@/lib/types";
import { groupStats } from "@/lib/tradeStats";
import { COLOR, ink, netColor, signed, tint } from "../theme";
import { WLB } from "../ui";

function Metric({ label, children, color }: { label: string; children: ReactNode; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 9, fontWeight: 800, color: "rgba(224,136,136,0.5)", marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: color ? 22 : 13, fontWeight: color ? 900 : 700, color: color ?? ink(0.5) }}>{children}</div>
    </div>
  );
}

/** Totales de los trades tomados en contra de la dirección operable. */
export function AgainstScenarioSummary({ trades }: { trades: TradeEntry[] }) {
  const s = groupStats(trades);
  return (
    <div style={{
      padding: "12px 16px", borderRadius: 12, marginBottom: 8,
      border: `1px solid ${tint("red", 0.3)}`, background: tint("red", 0.06),
      display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center",
    }}>
      <Metric label="TOTAL CONTRA ESCENARIO" color={COLOR.red}>{s.total} trades</Metric>
      <Metric label="WINRATE" color={s.winrate >= 50 ? COLOR.amber : COLOR.red}>{s.winrate.toFixed(0)}%</Metric>
      <Metric label="NET RR" color={netColor(s.netRR)}>{signed(s.netRR, 1)}R</Metric>
      <Metric label="DESGLOSE"><WLB s={s} /></Metric>
    </div>
  );
}
