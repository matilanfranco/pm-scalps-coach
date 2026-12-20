import Link from "next/link";
import type { MouseEvent } from "react";
import type { TradeEntry } from "@/lib/types";
import { outcomeKey, weekdayLabel } from "@/lib/helpers";
import { ink, outcomeTone, pill, tint } from "./theme";
import { OUTCOME_ICON, OutcomeTag, PlanTag, RRTag, SideTag, Tag, setupLabel } from "./ui";

export function formatDMY(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
}

export type TradeListActions = {
  /** URL del detalle del trade (preserva filtros para volver). */
  detailHref: (id: string) => string;
  onOpen: (t: TradeEntry) => void;
  onEdit: (t: TradeEntry) => void;
  onDelete: (t: TradeEntry) => void;
};

type ItemProps = TradeListActions & { trade: TradeEntry; number: number };

// ─── Acciones de fila ─────────────────────────────

const iconBtn = { width: 28, height: 28, borderRadius: 999, fontSize: 11, cursor: "pointer" } as const;

function RowActions({ trade, onEdit, onDelete }: Pick<ItemProps, "trade" | "onEdit" | "onDelete">) {
  const stop = (fn: () => void) => (e: MouseEvent) => { e.stopPropagation(); fn(); };
  return (
    <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
      <button onClick={stop(() => onEdit(trade))} aria-label="Editar trade" title="Editar"
        style={{ ...iconBtn, border: `1px solid ${tint("gold", 0.15)}`, background: "rgba(0,0,0,0.3)", color: ink(0.4) }}>✎</button>
      <button onClick={stop(() => onDelete(trade))} aria-label="Borrar trade" title="Borrar"
        style={{ ...iconBtn, border: `1px solid ${tint("red", 0.2)}`, background: tint("red", 0.06), color: "rgba(224,136,136,0.5)" }}>✕</button>
    </div>
  );
}

function SetupCell({ trade }: { trade: TradeEntry }) {
  const label = setupLabel(trade.setupTag);
  return label ? <Tag>{label}</Tag> : <span style={{ color: ink(0.2), fontSize: 12 }}>—</span>;
}

// ─── Mobile ───────────────────────────────────────

function TradeCard({ trade, number, onOpen, onEdit, onDelete }: ItemProps) {
  const k = outcomeKey(trade);
  const t = outcomeTone(k);
  const label = setupLabel(trade.setupTag);
  return (
    <div onClick={() => onOpen(trade)}
      style={{ position: "relative", padding: "14px 16px", borderRadius: 14, cursor: "pointer", border: `1px solid ${t.border}`, background: t.bg }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 8, paddingRight: 64 }}>
        <span style={{ fontSize: 10, fontWeight: 800, color: ink(0.35) }}>
          #{number} · {formatDMY(trade.createdAt)} · {trade.tradeTime || "—"}
        </span>
        <span style={{ marginLeft: 8, fontSize: 13, fontWeight: 900, color: t.color }}>{OUTCOME_ICON[k]}</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        <SideTag side={trade.tradeSide} />
        <Tag>{trade.instrument}</Tag>
        <RRTag trade={trade} />
        {label && <Tag>{label}</Tag>}
      </div>
      {trade.note?.trim() && (
        <div style={{ marginTop: 8, fontSize: 11, color: ink(0.35), overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
          {trade.note.trim()}
        </div>
      )}
      <div style={{ position: "absolute", top: 10, right: 10 }}>
        <RowActions trade={trade} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </div>
  );
}

// ─── Desktop ──────────────────────────────────────

const COLUMNS = ["#", "FECHA", "DÍA", "HORA", "INSTR", "DIR", "RESULTADO", "RR", "PLAN", "SETUP", ""];
const cell = { padding: "12px 12px 12px 0", fontSize: 12 } as const;

function TradeRow({ trade, number, detailHref, onOpen, onEdit, onDelete }: ItemProps) {
  return (
    <tr onClick={() => onOpen(trade)} className="history-row"
      style={{ borderBottom: `1px solid ${tint("gold", 0.07)}`, cursor: "pointer" }}>
      <td style={cell}>
        <Link href={detailHref(trade.id)} onClick={e => e.stopPropagation()} style={{ color: tint("amber", 0.6), fontWeight: 800, textDecoration: "none" }}>
          {number}
        </Link>
      </td>
      <td style={{ ...cell, color: ink(0.6), whiteSpace: "nowrap" }}>{formatDMY(trade.createdAt)}</td>
      <td style={{ ...cell, color: ink(0.4) }}>{weekdayLabel(trade.createdAt)}</td>
      <td style={{ ...cell, color: ink(0.5) }}>{trade.tradeTime || "—"}</td>
      <td style={{ ...cell, fontWeight: 800, color: ink(0.7) }}>{trade.instrument}</td>
      <td style={cell}><SideTag side={trade.tradeSide} /></td>
      <td style={cell}><OutcomeTag trade={trade} /></td>
      <td style={cell}><RRTag trade={trade} /></td>
      <td style={cell}><PlanTag followed={trade.followedPlan} /></td>
      <td style={cell}><SetupCell trade={trade} /></td>
      <td style={{ padding: "12px 0", textAlign: "right" }}>
        <RowActions trade={trade} onEdit={onEdit} onDelete={onDelete} />
      </td>
    </tr>
  );
}

const emptyText = "No hay trades con esos filtros.";

// ─── Lista ────────────────────────────────────────

export function TradeList({ trades, firstNumber, isMobile, ...actions }: TradeListActions & {
  trades: TradeEntry[];
  /** Número (descendente) que corresponde al primer trade de la página. */
  firstNumber: number;
  isMobile: boolean;
}) {
  if (isMobile) {
    return (
      <div style={{ display: "grid", gap: 10 }}>
        {trades.length === 0
          ? <div style={{ padding: "32px 0", textAlign: "center", color: ink(0.3), fontSize: 13 }}>{emptyText}</div>
          : trades.map((t, i) => <TradeCard key={t.id} trade={t} number={firstNumber - i} {...actions} />)}
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${tint("gold", 0.1)}` }}>
            {COLUMNS.map((h, i) => (
              <th key={i} style={{ padding: "10px 12px 10px 0", textAlign: "left", fontSize: 9, fontWeight: 800, letterSpacing: "0.15em", color: ink(0.28), whiteSpace: "nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trades.length === 0 ? (
            <tr><td colSpan={COLUMNS.length} style={{ padding: "32px 0", textAlign: "center", color: ink(0.3), fontSize: 13 }}>{emptyText}</td></tr>
          ) : trades.map((t, i) => <TradeRow key={t.id} trade={t} number={firstNumber - i} {...actions} />)}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, totalPages, totalItems, onChange }: {
  page: number; totalPages: number; totalItems: number; onChange: (p: number) => void;
}) {
  return (
    <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 10 }}>
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} style={{ ...pill(), opacity: page <= 1 ? 0.3 : 1 }}>← Prev</button>
      <span style={{ fontSize: 12, color: ink(0.35), fontWeight: 600 }}>
        {page} / {totalPages} <span style={{ color: ink(0.2) }}>({totalItems} trades)</span>
      </span>
      <button onClick={() => onChange(page + 1)} disabled={page >= totalPages} style={{ ...pill(), opacity: page >= totalPages ? 0.3 : 1 }}>Next →</button>
    </div>
  );
}
