import { useMemo } from "react";
import type { TradeEntry } from "@/lib/types";
import { groupByWeek, safeRR, type WeekSummary } from "@/lib/tradeStats";
import { COLOR, ink, signed, tint } from "./theme";
import { EmptyState, MiniStat, SectionLabel } from "./ui";

function weekLabel(mondayYMD: string): string {
  const monday = new Date(mondayYMD + "T12:00:00");
  const friday = new Date(monday);
  friday.setDate(monday.getDate() + 4);
  const fmt = (d: Date) => d.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  return `${fmt(monday)} — ${fmt(friday)}`;
}

function WinrateBar({ winrate }: { winrate: number }) {
  const color = winrate >= 60 ? "#4a9e6a" : winrate >= 40 ? COLOR.amber : "#b85555";
  return (
    <div style={{ marginTop: 10, height: 4, borderRadius: 999, background: tint("gold", 0.1), overflow: "hidden" }}>
      <div style={{ height: "100%", borderRadius: 999, width: `${winrate}%`, background: color, transition: "width 0.4s ease" }} />
    </div>
  );
}

function WeekCard({ week }: { week: WeekSummary }) {
  const { stats, bestWin } = week;
  const hue = stats.netRR > 0 ? "green" : stats.netRR < 0 ? "red" : null;
  const bestRR = bestWin ? safeRR(bestWin) : null;

  return (
    <div style={{
      borderRadius: 12, padding: "14px 16px",
      border: `1px solid ${hue ? tint(hue, 0.3) : tint("gold", 0.15)}`,
      background: hue ? tint(hue, 0.05) : "rgba(0,0,0,0.1)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: ink(0.7) }}>{weekLabel(week.key)}</div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: hue ? COLOR[hue] : ink(0.5) }}>{signed(stats.netRR)}R</div>
          <div style={{ fontSize: 11, color: ink(0.4), fontWeight: 700 }}>{stats.winrate.toFixed(0)}% WR</div>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <MiniStat label="TRADES">{stats.total}</MiniStat>
        <MiniStat label="W / L / BE">
          <span style={{ color: COLOR.green }}>{stats.wins}</span>
          <span style={{ color: ink(0.3) }}> / </span>
          <span style={{ color: COLOR.red }}>{stats.losses}</span>
          <span style={{ color: ink(0.3) }}> / </span>
          <span style={{ color: COLOR.amber }}>{stats.be}</span>
        </MiniStat>
        {stats.avgWinRR > 0 && (
          <MiniStat label="AVG WIN"><span style={{ color: COLOR.green }}>{stats.avgWinRR.toFixed(2)}R</span></MiniStat>
        )}
        {week.offPlan > 0 && <MiniStat label="FUERA PLAN" hue="red">{week.offPlan}</MiniStat>}
        {bestWin && bestRR && (
          <MiniStat label="MEJOR TRADE" hue="green">
            +{bestRR.toFixed(2)}R · {bestWin.instrument} {bestWin.tradeSide}
          </MiniStat>
        )}
      </div>

      {stats.wins + stats.losses > 0 && <WinrateBar winrate={stats.winrate} />}
    </div>
  );
}

export function WeeklySummary({ trades }: { trades: TradeEntry[] }) {
  const weeks = useMemo(() => groupByWeek(trades), [trades]);

  if (weeks.length === 0) return <EmptyState>No hay trades aún.</EmptyState>;

  return (
    <div style={{ marginTop: 16 }}>
      <SectionLabel style={{ marginBottom: 16 }}>RESUMEN SEMANAL</SectionLabel>
      <div style={{ display: "grid", gap: 10 }}>
        {weeks.map(w => <WeekCard key={w.key} week={w} />)}
      </div>
    </div>
  );
}
