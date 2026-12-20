import type { KPIs } from "@/lib/types";
import { card, ink, netColor } from "./theme";

function Kpi({ label, value, sub, color }: { label: string; value: string | number; sub: string; color?: string }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: "0.18em", color: ink(0.28), marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 900, color: color ?? ink(0.9) }}>{value}</div>
      <div style={{ fontSize: 11, color: ink(0.35), marginTop: 4 }}>{sub}</div>
    </div>
  );
}

export function KpiGrid({ kpis }: { kpis: KPIs }) {
  const pf = kpis.profitFactor === Infinity ? "∞" : kpis.profitFactor.toFixed(2);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px,1fr))", gap: 10, marginBottom: 12 }}>
      <Kpi label="TOTAL TRADES" value={kpis.total} sub={`W ${kpis.winCount} · L ${kpis.lossCount} · BE ${kpis.beCount}`} />
      <Kpi label="WINRATE" value={`${kpis.winrate.toFixed(1)}%`} sub={`${kpis.totalWithRR} trades con RR`} />
      <Kpi label="NET RR" value={kpis.netRR.toFixed(2)} sub={`Profit Factor: ${pf}`} color={netColor(kpis.netRR)} />
      <Kpi label="AVG RR POR TRADE" value={`${kpis.avgRR.toFixed(2)}R`} sub={`Expectancy: ${kpis.expectancy.toFixed(2)}R`} />
    </div>
  );
}
