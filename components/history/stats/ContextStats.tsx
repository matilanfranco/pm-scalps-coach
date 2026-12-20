import { useMemo } from "react";
import { CONTEXT_TAGS, type TradeEntry } from "@/lib/types";
import { isAgainstScenario } from "@/lib/tradeStats";
import { ink, tint } from "../theme";
import { SectionLabel } from "../ui";
import { AgainstScenarioSummary } from "./AgainstScenarioSummary";
import { HtfAlignmentStats, SideAndInstrumentStats, SmtStats } from "./BreakdownStats";
import { ScenarioCard } from "./ScenarioCard";
import { HourStats, WeekdayStats } from "./TimeStats";

/** Panel "Stats por contexto": rendimiento por categoría ICT y otras dimensiones. */
export function ContextStats({ trades }: { trades: TradeEntry[] }) {
  const { withScenario, against, untagged } = useMemo(() => {
    const tagged = trades.filter(t => t.contextTag);
    return {
      withScenario: tagged.filter(t => !isAgainstScenario(t)),
      against: tagged.filter(isAgainstScenario),
      untagged: trades.length - tagged.length,
    };
  }, [trades]);

  return (
    <div style={{ marginTop: 16 }}>
      {untagged > 0 && (
        <div style={{ fontSize: 11, color: ink(0.28), marginBottom: 12 }}>
          {untagged} trade{untagged !== 1 ? "s" : ""} sin categoría — editalos desde ✎ para completar el contexto.
        </div>
      )}

      <SectionLabel>TRADES A FAVOR DEL ESCENARIO</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 10, marginBottom: 16 }}>
        {CONTEXT_TAGS.map(tag => (
          <ScenarioCard key={tag} tag={tag} trades={withScenario.filter(t => t.contextTag === tag)} />
        ))}
      </div>

      <SectionLabel color={tint("red", 0.5)}>TRADES CONTRA EL ESCENARIO</SectionLabel>
      {against.length === 0 ? (
        <div style={{
          padding: "12px 16px", borderRadius: 12, marginBottom: 16, fontSize: 12, color: ink(0.3),
          border: `1px solid ${tint("red", 0.15)}`, background: tint("red", 0.03),
        }}>
          Sin trades contra el escenario registrados.
        </div>
      ) : (
        <div style={{ marginBottom: 16 }}>
          <AgainstScenarioSummary trades={against} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px,1fr))", gap: 8 }}>
            {CONTEXT_TAGS.map(tag => {
              const group = against.filter(t => t.contextTag === tag);
              return group.length > 0 && <ScenarioCard key={tag} tag={tag} trades={group} />;
            })}
          </div>
        </div>
      )}

      <SideAndInstrumentStats trades={trades} />
      <HourStats trades={trades} />
      <WeekdayStats trades={trades} />
      <HtfAlignmentStats trades={trades} />
      <SmtStats trades={trades} />
    </div>
  );
}
