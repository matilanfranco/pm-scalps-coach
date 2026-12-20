import { useMemo } from "react";
import type { TradeEntry } from "@/lib/types";
import { outcomeKey } from "@/lib/helpers";
import { equityCurve, type EquityPoint } from "@/lib/tradeStats";
import { ink, netColor, outcomeTone, signed, tint } from "./theme";
import { EmptyState, SectionLabel } from "./ui";

const W = 800;
const H = 200;
const PAD = 42;

/** Primer punto de cada mes, para las etiquetas del eje X. */
function monthTicks(points: EquityPoint[]) {
  const ticks: { x: number; label: string }[] = [];
  let last = "";
  for (const p of points) {
    if (!p.trade) continue;
    const m = new Date(p.trade.createdAt).toLocaleDateString("es-AR", { month: "short" });
    if (m !== last) {
      ticks.push({ x: p.index, label: m });
      last = m;
    }
  }
  return ticks;
}

function EquityChart({ points }: { points: EquityPoint[] }) {
  const ys = points.map(p => p.cumRR);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const rangeY = maxY - minY || 1;
  const rangeX = points[points.length - 1].index || 1;

  const px = (x: number) => PAD + (x / rangeX) * (W - PAD * 2);
  const py = (y: number) => H - PAD - ((y - minY) / rangeY) * (H - PAD * 2);

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"} ${px(p.index)} ${py(p.cumRR)}`).join(" ");
  const area = `${line} L ${px(rangeX)} ${py(minY)} L ${px(0)} ${py(minY)} Z`;
  const stroke = ys[ys.length - 1] >= 0 ? "#4a9e6a" : "#b85555";

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 320 }} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Curva de equity">
      {[0.25, 0.5, 0.75].map(f => (
        <line key={f} x1={PAD} y1={PAD + f * (H - PAD * 2)} x2={W - PAD} y2={PAD + f * (H - PAD * 2)} stroke={tint("gold", 0.06)} strokeWidth="1" />
      ))}
      {minY < 0 && maxY > 0 && (
        <line x1={PAD} y1={py(0)} x2={W - PAD} y2={py(0)} stroke={ink(0.1)} strokeWidth="1" strokeDasharray="4,4" />
      )}
      <defs>
        <linearGradient id="equity-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.22" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#equity-fill)" />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

      {points.map(p => p.trade && (
        <circle key={p.index} cx={px(p.index)} cy={py(p.cumRR)} r="3"
          fill={outcomeTone(outcomeKey(p.trade)).color} stroke="rgba(10,8,5,0.8)" strokeWidth="1.5" />
      ))}

      {monthTicks(points).map(t => (
        <text key={t.x} x={px(t.x)} y={H - 6} textAnchor="middle" fontSize="9" fill={ink(0.25)} fontFamily="monospace">{t.label}</text>
      ))}
      {Array.from(new Set([minY, 0, maxY])).map(v => (
        <text key={v} x={PAD - 4} y={py(v) + 4} textAnchor="end" fontSize="9" fill={ink(0.3)} fontFamily="monospace">{v.toFixed(0)}R</text>
      ))}
    </svg>
  );
}

export function EquityCurve({ trades }: { trades: TradeEntry[] }) {
  const points = useMemo(() => equityCurve(trades), [trades]);

  if (points.length < 2) return <EmptyState>No hay suficientes trades para mostrar la curva.</EmptyState>;

  const finalRR = points[points.length - 1].cumRR;

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel style={{ marginBottom: 0 }}>CURVA DE EQUITY — NET RR ACUMULADO</SectionLabel>
        <div style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 11 }}>
          <div style={{ color: ink(0.35) }}>
            <span style={{ color: netColor(finalRR), fontWeight: 900, fontSize: 16 }}>{signed(finalRR, 1)}R</span> total
          </div>
          <div style={{ color: ink(0.28) }}>{points.length - 1} trades</div>
        </div>
      </div>
      <div style={{ width: "100%", overflowX: "auto" }}>
        <EquityChart points={points} />
      </div>
    </div>
  );
}
