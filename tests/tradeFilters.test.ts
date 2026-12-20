import { describe, expect, it } from "vitest";
import {
  DEFAULT_FILTERS, filterTrades, filtersFromParams, filtersToParams, type HistoryFilters,
} from "@/lib/tradeFilters";
import { at, loss, win } from "./factory";

const f = (over: Partial<HistoryFilters>): HistoryFilters => ({ ...DEFAULT_FILTERS, ...over });
const ids = (ts: { id: string }[]) => ts.map(t => t.id);

describe("filterTrades", () => {
  const a = win(2, { id: "a", createdAt: at(2026, 3, 9), tradeSide: "BUY", setupTag: "A", note: "SMT limpio en NQ" });
  const b = loss({ id: "b", createdAt: at(2026, 3, 10), tradeSide: "SELL", contextTag: "REVERSAL-SWEEP", smtEntry: true });
  const c = win(1, { id: "c", createdAt: at(2026, 3, 13), smtStructural: true, smtEntry: true, setupTag: "B" });
  const all = [a, b, c];

  it("sin filtros devuelve todo, del más nuevo al más viejo", () => {
    expect(ids(filterTrades(all, DEFAULT_FILTERS))).toEqual(["c", "b", "a"]);
  });

  it("filtra por resultado y por lado", () => {
    expect(ids(filterTrades(all, f({ outcome: "loss" })))).toEqual(["b"]);
    expect(ids(filterTrades(all, f({ side: "SELL" })))).toEqual(["b"]);
  });

  it("filtra por día de semana", () => {
    expect(ids(filterTrades(all, f({ weekday: "Viernes" })))).toEqual(["c"]);
  });

  it("el rango de fechas es inclusivo en ambos extremos", () => {
    expect(ids(filterTrades(all, f({ from: "2026-03-09", to: "2026-03-10" })))).toEqual(["b", "a"]);
  });

  it("filtra por categoría de contexto", () => {
    expect(ids(filterTrades(all, f({ context: "REVERSAL-SWEEP" })))).toEqual(["b"]);
  });

  it("filtros SMT: entry, estructural y ambos", () => {
    expect(ids(filterTrades(all, f({ smt: "smt_entry" })))).toEqual(["c", "b"]);
    expect(ids(filterTrades(all, f({ smt: "smt_structural" })))).toEqual(["c"]);
    expect(ids(filterTrades(all, f({ smt: "smt_both" })))).toEqual(["c"]);
  });

  it("filtra por setup", () => {
    expect(ids(filterTrades(all, f({ setup: "A" })))).toEqual(["a"]);
  });

  it("la búsqueda ignora mayúsculas y mira la nota", () => {
    expect(ids(filterTrades(all, f({ q: "  smt LIMPIO " })))).toEqual(["a"]);
  });

  it("combina filtros con AND", () => {
    expect(filterTrades(all, f({ outcome: "win", side: "SELL" }))).toEqual([]);
  });

  it("no muta el array original", () => {
    const input = [a, b, c];
    filterTrades(input, DEFAULT_FILTERS);
    expect(ids(input)).toEqual(["a", "b", "c"]);
  });
});

describe("query string", () => {
  it("los filtros por defecto generan una URL vacía", () => {
    expect(filtersToParams(DEFAULT_FILTERS).toString()).toBe("");
  });

  it("solo serializa lo que difiere del default, y la página si es > 1", () => {
    const qs = filtersToParams(f({ outcome: "win", weekday: "Lunes" }), 3);
    expect(Object.fromEntries(qs)).toEqual({ outcome: "win", day: "Lunes", p: "3" });
  });

  it("ida y vuelta conserva los filtros", () => {
    const original = f({ outcome: "loss", side: "BUY", context: "CONT-AM", smt: "smt_both", setup: "B", from: "2026-01-01", q: "nq" });
    expect(filtersFromParams(filtersToParams(original))).toEqual(original);
  });

  it("valores inválidos en la URL caen al default", () => {
    const parsed = filtersFromParams(new URLSearchParams("outcome=hack&side=LONG&day=Sabado&setup=Z"));
    expect(parsed).toEqual(DEFAULT_FILTERS);
  });

  it("tolera params null", () => {
    expect(filtersFromParams(null)).toEqual(DEFAULT_FILTERS);
  });
});
