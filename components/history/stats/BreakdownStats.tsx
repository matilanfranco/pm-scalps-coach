// Comparativas simples: BUY vs SELL, NQ vs ES, alineación HTF y confluencia SMT.

import type { TradeEntry } from "@/lib/types";
import { groupStats } from "@/lib/tradeStats";
import { COLOR, ink, signed, tint, tone, NEUTRAL, type ToneStyle } from "../theme";
import { SectionLabel, StatsCard } from "../ui";

type Group = {
  key: string;
  label: string;
  desc?: string;
  t: ToneStyle;
  match: (t: TradeEntry) => boolean;
};

function StatsGrid({ trades, groups, columns, wrColored }: {
  trades: TradeEntry[]; groups: Group[]; columns: string; wrColored?: boolean;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: columns, gap: 8 }}>
      {groups.map(g => (
        <StatsCard key={g.key} label={g.label} desc={g.desc} t={g.t} wrColored={wrColored}
          stats={groupStats(trades.filter(g.match))} />
      ))}
    </div>
  );
}

const SIDE_GROUPS: Group[] = [
  { key: "BUY", label: "BUY", t: tone("blue", 0.06, 0.2), match: t => t.tradeSide === "BUY" },
  { key: "SELL", label: "SELL", t: tone("red", 0.06, 0.2), match: t => t.tradeSide === "SELL" },
];

const INSTRUMENT_GROUPS: Group[] = [
  { key: "NQ", label: "NQ", t: tone("amber", 0.06, 0.2), match: t => t.instrument === "NQ" },
  { key: "ES", label: "ES", t: tone("blue", 0.06, 0.2), match: t => t.instrument === "ES" },
];

export function SideAndInstrumentStats({ trades }: { trades: TradeEntry[] }) {
  return (
    <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
      <StatsGrid trades={trades} groups={SIDE_GROUPS} columns="1fr 1fr" />
      <StatsGrid trades={trades} groups={INSTRUMENT_GROUPS} columns="1fr 1fr" />
    </div>
  );
}

// ─── HTF ──────────────────────────────────────────

const HTF_GROUPS: Group[] = [
  { key: "favor", label: "A FAVOR", desc: "HTF alineado con tu entrada", t: tone("green", 0.06, 0.22), match: t => t.htfAligned === true },
  { key: "contra", label: "EN CONTRA", desc: "HTF opuesto a tu entrada", t: tone("red", 0.06, 0.22), match: t => t.htfAligned === false },
  { key: "none", label: "SIN DATO", desc: "HTF no registrado", t: { ...NEUTRAL, color: ink(0.3) }, match: t => t.htfAligned == null },
];

function HtfDelta({ trades }: { trades: TradeEntry[] }) {
  const favor = groupStats(trades.filter(t => t.htfAligned === true));
  const contra = groupStats(trades.filter(t => t.htfAligned === false));
  if (favor.total === 0 || contra.total === 0) return null;
  const diff = favor.winrate - contra.winrate;

  return (
    <div style={{
      marginTop: 10, padding: "12px 16px", borderRadius: 12, display: "flex", alignItems: "center", gap: 12,
      border: `1px solid ${tint("gold", 0.12)}`, background: "rgba(0,0,0,0.15)",
    }}>
      <div style={{ fontSize: 11, color: ink(0.4), fontWeight: 600, flex: 1 }}>Cuando el HTF está a favor ganás</div>
      <div style={{ fontSize: 16, fontWeight: 900, color: diff > 0 ? COLOR.green : COLOR.red }}>{signed(diff, 0)}%</div>
      <div style={{ fontSize: 11, color: ink(0.3), fontWeight: 700 }}>más que en contra</div>
    </div>
  );
}

export function HtfAlignmentStats({ trades }: { trades: TradeEntry[] }) {
  return (
    <div style={{ marginTop: 16, marginBottom: 16 }}>
      <SectionLabel style={{ letterSpacing: "0.15em" }}>ALINEACIÓN HTF H1/H4</SectionLabel>
      <StatsGrid trades={trades} groups={HTF_GROUPS} columns="1fr 1fr 1fr" wrColored />
      <HtfDelta trades={trades} />
    </div>
  );
}

// ─── SMT ──────────────────────────────────────────

const smtTone = tone("blue", 0.05, 0.2);

const SMT_GROUPS: Group[] = [
  { key: "structural", label: "SMT HTF Liq. a favor", desc: "NQ/ES en nivel HTF a favor de entrada", t: smtTone, match: t => !!t.smtStructural },
  { key: "entry", label: "SMT Entry", desc: "M2/M5 · manipulación zona", t: smtTone, match: t => !!t.smtEntry },
  { key: "both", label: "SMT Ambos", desc: "Estructural + Entry", t: smtTone, match: t => !!t.smtStructural && !!t.smtEntry },
  { key: "amd", label: "AMD Previo", desc: "AMD antes de entry", t: smtTone, match: t => !!t.amdPresented },
  { key: "none", label: "Sin SMT", desc: "Sin estructural ni entry", t: smtTone, match: t => t.smtStructural === false && t.smtEntry === false },
];

export function SmtStats({ trades }: { trades: TradeEntry[] }) {
  return (
    <div style={{ marginTop: 16 }}>
      <SectionLabel style={{ letterSpacing: "0.15em" }}>CONFLUENCIA SMT</SectionLabel>
      <StatsGrid trades={trades} groups={SMT_GROUPS} columns="repeat(auto-fit, minmax(140px,1fr))" wrColored />
    </div>
  );
}
