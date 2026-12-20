import type { ReactNode } from "react";
import { CONTEXT_TAGS } from "@/lib/types";
import { WEEKDAYS } from "@/lib/tradeStats";
import type {
  ContextFilter, HistoryFilters, OutcomeFilter, SetupFilter, SideFilter, SmtFilter, WeekdayFilter,
} from "@/lib/tradeFilters";
import { card, ink, inputStyle, pill, tint, type PillVariant } from "./theme";

type SetFilter = <K extends keyof HistoryFilters>(key: K, value: HistoryFilters[K]) => void;

type Option<T> = { value: T; label: string; variant?: PillVariant };

/** Fila de botones toggle mutuamente excluyentes. */
function PillGroup<T extends string>({ options, value, onChange }: {
  options: Option<T>[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <>
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)} style={pill(value === o.value, o.variant)} aria-pressed={value === o.value}>
          {o.label}
        </button>
      ))}
    </>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${tint("gold", 0.08)}` }}>
      <span style={{ fontSize: 10, fontWeight: 800, color: ink(0.25), letterSpacing: "0.12em", alignSelf: "center" }}>{label}</span>
      {children}
    </div>
  );
}

const Divider = () => <div style={{ width: 1, height: 20, background: tint("gold", 0.1) }} />;

const OUTCOME_OPTIONS: Option<OutcomeFilter>[] = [
  { value: "all", label: "Todos" },
  { value: "win", label: "✅ Wins", variant: "green" },
  { value: "loss", label: "❌ Losses", variant: "red" },
  { value: "be", label: "◻︎ BE", variant: "amber" },
];

const SIDE_OPTIONS: Option<SideFilter>[] = [
  { value: "all", label: "±" },
  { value: "BUY", label: "BUY" },
  { value: "SELL", label: "SELL" },
];

const CONTEXT_VARIANT: Record<(typeof CONTEXT_TAGS)[number], PillVariant> = {
  "CONT-AM": "default",
  "CONT-AM-SWEEP": "green",
  "REVERSAL-SWEEP": "amber",
  "REVERSAL-NO-SWEEP": "red",
};

const CONTEXT_OPTIONS: Option<ContextFilter>[] = [
  { value: "all", label: "Todas" },
  ...CONTEXT_TAGS.map(tag => ({ value: tag, label: tag, variant: CONTEXT_VARIANT[tag] })),
];

const SMT_OPTIONS: Option<SmtFilter>[] = [
  { value: "all", label: "Todos" },
  { value: "smt_structural", label: "Estructural", variant: "amber" },
  { value: "smt_entry", label: "Entry", variant: "amber" },
  { value: "smt_both", label: "Ambos", variant: "green" },
];

const SETUP_OPTIONS: Option<SetupFilter>[] = [
  { value: "all", label: "Todos" },
  { value: "A", label: "Setup A", variant: "sky" },
  { value: "B", label: "Setup B", variant: "violet" },
];

export function HistoryFiltersPanel({ filters, setFilter, onReset }: {
  filters: HistoryFilters; setFilter: SetFilter; onReset: () => void;
}) {
  return (
    <div style={{ ...card, marginBottom: 12 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <PillGroup options={OUTCOME_OPTIONS} value={filters.outcome} onChange={v => setFilter("outcome", v)} />
        <Divider />
        <PillGroup options={SIDE_OPTIONS} value={filters.side} onChange={v => setFilter("side", v)} />
        <Divider />
        <select
          value={filters.weekday}
          onChange={e => setFilter("weekday", e.target.value as WeekdayFilter)}
          aria-label="Día de la semana"
          style={{ ...inputStyle, borderRadius: 999, cursor: "pointer", color: ink(0.4), fontWeight: 700 }}
        >
          <option value="ALL">Todos los días</option>
          {WEEKDAYS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 10, color: ink(0.28), fontWeight: 700 }}>De</span>
          <input type="date" value={filters.from} onChange={e => setFilter("from", e.target.value)} aria-label="Desde" style={inputStyle} />
          <span style={{ fontSize: 10, color: ink(0.28), fontWeight: 700 }}>a</span>
          <input type="date" value={filters.to} onChange={e => setFilter("to", e.target.value)} aria-label="Hasta" style={inputStyle} />
        </div>
        <input
          value={filters.q}
          onChange={e => setFilter("q", e.target.value)}
          placeholder="Buscar…"
          aria-label="Buscar en notas"
          style={{ ...inputStyle, borderRadius: 999, padding: "0 12px", fontWeight: 600, width: 120 }}
        />
        <button onClick={onReset} style={{ ...pill(), marginLeft: "auto" }}>Clear</button>
      </div>

      <FilterRow label="CATEGORÍA">
        <PillGroup options={CONTEXT_OPTIONS} value={filters.context} onChange={v => setFilter("context", v)} />
      </FilterRow>
      <FilterRow label="SMT">
        <PillGroup options={SMT_OPTIONS} value={filters.smt} onChange={v => setFilter("smt", v)} />
      </FilterRow>
      <FilterRow label="SETUP">
        <PillGroup options={SETUP_OPTIONS} value={filters.setup} onChange={v => setFilter("setup", v)} />
      </FilterRow>
    </div>
  );
}
