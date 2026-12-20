// lib/editTradeForm.ts
// Estado del formulario de edición y su conversión desde/hacia un TradeEntry.

import type {
  AmDir, AmReac, CisdDir, ConfirmationCandle, FollowedPlan, HtfStruct,
  Instrument, LevelLabel, M15Struct, OutcomeDb, SetupTag, TradeEntry, TradeSide,
} from "./types";
import type { TradePatch } from "./tradesDb";
import { buildTimestamp, formatYMD, normalizeOutcome, parseRR } from "./helpers";
import { computeContextTag } from "./journalLogic";

/** Respuesta a las preguntas "¿hubo X?" del contexto. null = sin responder. */
export type YesNoAnswer = "si" | "no" | null;

export type EditTradeForm = {
  // Trade
  date: string;
  time: string;
  instrument: Instrument;
  side: TradeSide;
  outcome: OutcomeDb;
  rr: string;
  setupTag: SetupTag;
  followedPlan: FollowedPlan;
  note: string;
  // Confluencias
  confirmationCandle: ConfirmationCandle;
  smtStructural: boolean | null;
  smtEntry: boolean | null;
  amdPresented: boolean | null;
  // Contexto ICT
  amSweep: YesNoAnswer;
  amSweepNivel: LevelLabel;
  amReac: AmReac;
  amDir: AmDir;
  htfStruct: HtfStruct;
  pmSweep: YesNoAnswer;
  pmSweepNivel: LevelLabel;
  pmReac: AmReac;
  m15Struct: M15Struct;
  hasCisd: YesNoAnswer;
  cisdDir: CisdDir;
};

export function tradeToForm(t: TradeEntry): EditTradeForm {
  return {
    date: formatYMD(t.createdAt),
    time: t.tradeTime || "",
    instrument: t.instrument ?? "NQ",
    side: t.tradeSide,
    outcome: normalizeOutcome(t.outcome),
    rr: t.rr != null ? String(t.rr) : "",
    setupTag: t.setupTag ?? "unknown",
    followedPlan: t.followedPlan,
    note: t.note ?? "",

    confirmationCandle: t.confirmationCandle ?? null,
    smtStructural: t.smtStructural ?? null,
    smtEntry: t.smtEntry ?? null,
    amdPresented: t.amdPresented ?? null,

    // Las preguntas sí/no no se guardan: se infieren de los datos cargados.
    amSweep: t.amSweepNivel ? "si" : t.amDir ? "no" : null,
    amSweepNivel: t.amSweepNivel ?? null,
    amReac: t.amReac ?? null,
    amDir: t.amDir ?? null,
    htfStruct: t.htfStruct ?? null,
    pmSweep: t.pmSweepNivel ? "si" : t.m15Struct ? "no" : null,
    pmSweepNivel: t.pmSweepNivel ?? null,
    pmReac: t.pmReac ?? null,
    m15Struct: t.m15Struct ?? null,
    hasCisd: t.cisdDir ? "si" : null,
    cisdDir: t.cisdDir ?? null,
  };
}

/**
 * Convierte el formulario en el patch que se manda a la base.
 * Recalcula la categoría (contextTag) y la alineación HTF con la misma lógica del pretrade.
 */
export function formToPatch(f: EditTradeForm): TradePatch {
  // Si se respondió "no" a una pregunta, sus campos dependientes no aplican.
  const amSweepNivel = f.amSweep === "no" ? null : f.amSweepNivel;
  const amReac = f.amSweep === "no" ? null : f.amReac;
  const pmSweepNivel = f.pmSweep === "no" ? null : f.pmSweepNivel;
  const pmReac = f.pmSweep === "no" ? null : f.pmReac;
  const cisdDir = f.hasCisd === "no" ? null : f.cisdDir;

  const ctx = computeContextTag(
    {
      amDir: f.amDir, amSweepNivel, amReac, htfStruct: f.htfStruct,
      pmSweepNivel, pmReac, m15Struct: f.m15Struct, cisdDir,
    },
    f.side,
  );

  return {
    createdAt: buildTimestamp(f.date, f.time),
    tradeTime: f.time,
    tradeSide: f.side,
    followedPlan: f.followedPlan,
    rr: f.rr.trim() === "" ? null : parseRR(f.rr),
    outcome: f.outcome,
    setupTag: f.setupTag,
    note: f.note,
    instrument: f.instrument,

    amDir: f.amDir,
    amSweepNivel,
    amReac,
    htfStruct: f.htfStruct,
    pmSweepNivel,
    pmReac,
    m15Struct: f.m15Struct,
    cisdDir,
    contextTag: ctx.contextTag,
    htfAligned: ctx.htfAligned,

    confirmationCandle: f.confirmationCandle,
    smtStructural: f.smtStructural,
    smtEntry: f.smtEntry,
    amdPresented: f.amdPresented,
  };
}
