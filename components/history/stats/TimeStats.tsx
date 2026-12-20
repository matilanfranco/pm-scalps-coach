import type { TradeEntry } from "@/lib/types";
import { WEEKDAYS, groupStats, weekdayEs } from "@/lib/tradeStats";
import { CompactStat, SectionLabel } from "../ui";

/** Franjas horarias (hora NY, tal como se carga en el trade). */
const HOUR_BUCKETS: { label: string; match: (time: string) => boolean }[] = [
  { label: "13:xx", match: h => h >= "13:00" && h < "14:00" },
  { label: "14:xx", match: h => h >= "14:00" && h < "15:00" },
  { label: "15:xx", match: h => h >= "15:00" },
];

export function HourStats({ trades }: { trades: TradeEntry[] }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <SectionLabel style={{ letterSpacing: "0.15em" }}>POR HORARIO</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
        {HOUR_BUCKETS.map(b => (
          <CompactStat key={b.label} label={b.label}
            stats={groupStats(trades.filter(t => b.match(t.tradeTime || "")))} />
        ))}
      </div>
    </div>
  );
}

export function WeekdayStats({ trades }: { trades: TradeEntry[] }) {
  return (
    <div>
      <SectionLabel style={{ letterSpacing: "0.15em" }}>POR DÍA DE SEMANA</SectionLabel>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {WEEKDAYS.map(day => {
          const stats = groupStats(trades.filter(t => weekdayEs(t.createdAt) === day));
          return (
            <CompactStat key={day} label={day.slice(0, 3).toUpperCase()} stats={stats}
              footer={`${stats.total} trades`} />
          );
        })}
      </div>
    </div>
  );
}
