import { describe, expect, it } from "vitest";
import { computeContextTag, type ContextInput } from "@/lib/journalLogic";
import { formToPatch, tradeToForm } from "@/lib/editTradeForm";
import { makeTrade } from "./factory";

const ctx = (over: Partial<ContextInput>): ContextInput => ({
  amDir: null, amSweepNivel: null, amReac: null, htfStruct: null,
  pmSweepNivel: null, pmReac: null, m15Struct: null, cisdDir: null,
  ...over,
});

describe("computeContextTag", () => {
  it("continuación de la AM sin sweep → CONT-AM", () => {
    expect(computeContextTag(ctx({ amDir: "alcista", m15Struct: "alcista" }), "BUY").contextTag).toBe("CONT-AM");
  });

  it("continuación con sweep en la sesión → CONT-AM-SWEEP", () => {
    expect(computeContextTag(ctx({ amDir: "bajista", pmSweepNivel: "PDH" }), "SELL").contextTag).toBe("CONT-AM-SWEEP");
  });

  it("CISD en contra de la AM con sweep → REVERSAL-SWEEP", () => {
    const r = computeContextTag(ctx({ amDir: "alcista", pmSweepNivel: "London H", cisdDir: "bajista" }), "SELL");
    expect(r.contextTag).toBe("REVERSAL-SWEEP");
    expect(r.operableDir).toBe("bajista");
  });

  it("M15 en contra de la AM sin sweep → REVERSAL-NO-SWEEP", () => {
    expect(computeContextTag(ctx({ amDir: "alcista", m15Struct: "bajista" }), "SELL").contextTag).toBe("REVERSAL-NO-SWEEP");
  });

  it("AM sin dirección → sin categoría", () => {
    expect(computeContextTag(ctx({ amDir: "sin-dir", m15Struct: "alcista" }), "BUY").contextTag).toBeNull();
  });

  it("htfAligned compara la estructura HTF con el lado del trade", () => {
    expect(computeContextTag(ctx({ htfStruct: "alcista" }), "BUY").htfAligned).toBe(true);
    expect(computeContextTag(ctx({ htfStruct: "alcista" }), "SELL").htfAligned).toBe(false);
    expect(computeContextTag(ctx({}), "BUY").htfAligned).toBeNull();
  });
});

describe("editTradeForm", () => {
  const trade = makeTrade({
    rr: 2,
    outcome: "win",
    amDir: "alcista",
    amSweepNivel: "PDL",
    amReac: "absorbio",
    m15Struct: "alcista",
    htfStruct: "bajista",
    contextTag: "CONT-AM",
  });

  it("infiere las respuestas sí/no a partir de los datos guardados", () => {
    const form = tradeToForm(trade);
    expect(form.amSweep).toBe("si");
    expect(form.pmSweep).toBe("no"); // hay M15 pero no sweep en sesión
    expect(form.hasCisd).toBeNull();
    expect(form.rr).toBe("2");
  });

  it("sin cambios, el patch conserva los datos del trade", () => {
    const patch = formToPatch(tradeToForm(trade));
    expect(patch).toMatchObject({
      rr: 2, outcome: "win", amDir: "alcista", amSweepNivel: "PDL", amReac: "absorbio",
      contextTag: "CONT-AM", htfAligned: false, createdAt: trade.createdAt,
    });
  });

  it("responder 'no' al sweep limpia nivel y reacción", () => {
    const patch = formToPatch({ ...tradeToForm(trade), amSweep: "no" });
    expect(patch.amSweepNivel).toBeNull();
    expect(patch.amReac).toBeNull();
  });

  it("recalcula la categoría al cambiar el contexto", () => {
    const patch = formToPatch({ ...tradeToForm(trade), hasCisd: "si", cisdDir: "bajista", side: "SELL" });
    expect(patch.contextTag).toBe("REVERSAL-NO-SWEEP");
    expect(patch.htfAligned).toBe(true);
  });

  it("RR vacío se guarda como null (no como 0)", () => {
    expect(formToPatch({ ...tradeToForm(trade), rr: "" }).rr).toBeNull();
  });

  it("acepta coma decimal en el RR", () => {
    expect(formToPatch({ ...tradeToForm(trade), rr: "1,5" }).rr).toBe(1.5);
  });
});
