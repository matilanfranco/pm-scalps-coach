"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { TradeEntry } from "@/lib/types";
import type { TradePatch } from "@/lib/tradesDb";
import { computeKPIs } from "@/lib/helpers";
import { downloadCSV } from "@/lib/csv";
import { filterTrades, filtersToParams } from "@/lib/tradeFilters";
import { useTrades } from "@/hooks/useTrades";
import { useHistoryFilters } from "@/hooks/useHistoryFilters";
import { useIsMobile } from "@/hooks/useIsMobile";
import { AnalyticsPanel } from "@/components/history/AnalyticsPanel";
import { DailyObjective } from "@/components/history/DailyObjective";
import { HistoryFiltersPanel } from "@/components/history/HistoryFiltersPanel";
import { KpiGrid } from "@/components/history/KpiGrid";
import { Pagination, TradeList, formatDMY } from "@/components/history/TradeList";
import { EditTradeModal } from "@/components/history/edit/EditTradeModal";
import { COLOR, card, ink, pill, tint } from "@/components/history/theme";

const PAGE_SIZE = 15;

function Background() {
  return (
    <>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, backgroundImage: "url('/PM_SCALPS_BG.png')", backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "fixed", inset: 0, zIndex: 1, background: "rgba(6,4,2,0.78)", backgroundImage: "radial-gradient(ellipse 100% 45% at 50% 0%, rgba(150,90,20,0.22) 0%, transparent 60%)" }} />
    </>
  );
}

function PageHeader({ onExportAll, onExportFiltered }: { onExportAll: () => void; onExportFiltered: () => void }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginBottom: 20 }}>
      <div>
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.22em", color: tint("amber", 0.45) }}>JOURNAL</div>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: ink(0.9), margin: "2px 0 0" }}>History</h1>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button onClick={onExportAll} style={pill()}>Export ALL (CSV)</button>
        <button onClick={onExportFiltered} style={pill()}>Export filtrado (CSV)</button>
      </div>
    </div>
  );
}

function HistoryPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();

  const { ready, trades, saveTrade, removeTrade } = useTrades();
  const { filters, setFilter, resetFilters, page, setPage } = useHistoryFilters();

  // Si se llega con ?edit=<id> (desde el detalle), se abre el modal apenas cargue el trade.
  const [editing, setEditing] = useState<{ id: string; fromDetail: boolean } | null>(() => {
    const id = searchParams?.get("edit");
    return id ? { id, fromDetail: true } : null;
  });
  const editingTrade = editing ? trades.find(t => t.id === editing.id) ?? null : null;

  const filtered = useMemo(() => filterTrades(trades, filters), [trades, filters]);
  const kpis = useMemo(() => computeKPIs(filtered), [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  /** URL del detalle: incluye cómo volver y la lista filtrada para navegar prev/next. */
  const detailHref = useCallback((tradeId: string) => {
    const qs = filtersToParams(filters, page).toString();
    const back = qs ? `/journal/history?${qs}` : "/journal/history";
    const ids = filtered.map(t => t.id).join(",");
    return `/journal/history/${tradeId}?back=${encodeURIComponent(back)}&ids=${encodeURIComponent(ids)}`;
  }, [filters, page, filtered]);

  const closeEditor = useCallback((navigateToDetail: boolean) => {
    if (navigateToDetail && editing) router.push(detailHref(editing.id));
    setEditing(null);
  }, [editing, router, detailHref]);

  const handleSave = useCallback(async (patch: TradePatch) => {
    if (!editing) return;
    await saveTrade(editing.id, patch);
    closeEditor(editing.fromDetail);
  }, [editing, saveTrade, closeEditor]);

  const handleDelete = useCallback(async (t: TradeEntry) => {
    if (!window.confirm(`¿Borrar?\n${formatDMY(t.createdAt)} · ${t.instrument} · ${t.tradeSide}`)) return;
    try {
      await removeTrade(t.id);
    } catch (e) {
      console.error(e);
      alert("No se pudo borrar.");
    }
  }, [removeTrade]);

  if (!ready) {
    return (
      <div style={{ minHeight: "100vh", background: COLOR.bg, display: "flex", alignItems: "center", justifyContent: "center", color: ink(0.3), fontSize: 13 }}>
        Cargando…
      </div>
    );
  }

  return (
    <>
      <Background />

      <main style={{ position: "relative", zIndex: 2, maxWidth: 1000, margin: "0 auto", padding: "24px 20px 48px" }}>
        <PageHeader
          onExportAll={() => downloadCSV(trades, "pm-ALL.csv")}
          onExportFiltered={() => downloadCSV(filtered, "pm-filtrado.csv")}
        />

        <DailyObjective />
        <KpiGrid kpis={kpis} />
        <AnalyticsPanel allTrades={trades} filteredTrades={filtered} />
        <HistoryFiltersPanel filters={filters} setFilter={setFilter} onReset={resetFilters} />

        <section style={card}>
          <TradeList
            trades={pageItems}
            firstNumber={filtered.length - (currentPage - 1) * PAGE_SIZE}
            isMobile={isMobile}
            detailHref={detailHref}
            onOpen={t => router.push(detailHref(t.id))}
            onEdit={t => setEditing({ id: t.id, fromDetail: false })}
            onDelete={handleDelete}
          />
          <Pagination page={currentPage} totalPages={totalPages} totalItems={filtered.length} onChange={setPage} />
        </section>
      </main>

      {editingTrade && (
        <EditTradeModal
          key={editingTrade.id}
          trade={editingTrade}
          onSave={handleSave}
          onClose={() => closeEditor(editing?.fromDetail ?? false)}
        />
      )}
    </>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: COLOR.bg }} />}>
      <HistoryPageInner />
    </Suspense>
  );
}
