import { describe, expect, it } from "vitest";
import { CSV_COLUMNS, csvCell, tradesToCSV } from "@/lib/csv";
import { at, win } from "./factory";

describe("csvCell", () => {
  it("envuelve en comillas y duplica las comillas internas", () => {
    expect(csvCell('dijo "SMT"')).toBe('"dijo ""SMT"""');
  });

  it("null y undefined quedan vacíos", () => {
    expect(csvCell(null)).toBe('""');
    expect(csvCell(undefined)).toBe('""');
  });

  it("conserva comas y saltos de línea dentro de la celda", () => {
    expect(csvCell("a, b\nc")).toBe('"a, b\nc"');
  });
});

describe("tradesToCSV", () => {
  const trade = win(2.5, {
    id: "abc",
    createdAt: at(2026, 3, 10, 14, 30),
    instrument: "ES",
    tradeSide: "SELL",
    contextTag: "CONT-AM-SWEEP",
    htfAligned: false,
    smtStructural: true,
    smtEntry: null,
    note: 'entré "tarde", pero ok',
  });

  const [header, row] = tradesToCSV([trade]).split("\n");
  const cells = row.split('","');
  const col = (name: string) => cells[CSV_COLUMNS.findIndex(c => c.header === name)].replace(/^"|"$/g, "");

  it("la primera línea es el header", () => {
    expect(header.split(",")).toEqual(CSV_COLUMNS.map(c => c.header));
  });

  it("una fila por trade, con la misma cantidad de columnas", () => {
    expect(cells).toHaveLength(CSV_COLUMNS.length);
  });

  it("exporta los datos principales", () => {
    expect(col("id")).toBe("abc");
    expect(col("date")).toBe("2026-03-10");
    expect(col("instrument")).toBe("ES");
    expect(col("side")).toBe("SELL");
    expect(col("outcome")).toBe("win");
    expect(col("rr")).toBe("2.5");
    expect(col("context_tag")).toBe("CONT-AM-SWEEP");
  });

  it("booleanos como si/no, y vacío si no hay dato", () => {
    expect(col("htf_aligned")).toBe("no");
    expect(col("smt_structural")).toBe("si");
    expect(col("smt_entry")).toBe("");
  });

  it("escapa las comillas de la nota", () => {
    expect(col("note")).toBe('entré ""tarde"", pero ok');
  });

  it("sin trades exporta solo el header", () => {
    expect(tradesToCSV([]).split("\n")).toHaveLength(1);
  });
});
