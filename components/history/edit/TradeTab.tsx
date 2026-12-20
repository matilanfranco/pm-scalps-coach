import type { ConfirmationCandle, Instrument, OutcomeDb, SetupTag } from "@/lib/types";
import type { EditTradeForm } from "@/lib/editTradeForm";
import { isValidHHMM } from "@/lib/helpers";
import { tint } from "../theme";
import { ChoiceGroup, Field, YES_NO_UNKNOWN, selectInput, textInput, type Choice } from "./fields";

type Props = {
  form: EditTradeForm;
  set: <K extends keyof EditTradeForm>(key: K, value: EditTradeForm[K]) => void;
};

const INSTRUMENTS: Choice<Instrument>[] = [{ value: "NQ", label: "NQ" }, { value: "ES", label: "ES" }];
const SIDES: Choice<"BUY" | "SELL">[] = [{ value: "BUY", label: "BUY" }, { value: "SELL", label: "SELL" }];
const PLAN: Choice<"yes" | "no">[] = [
  { value: "yes", label: "Cumplí ✓", variant: "green" },
  { value: "no", label: "No cumplí ✗", variant: "red" },
];
const CONFIRMATION: Choice<ConfirmationCandle>[] = [
  { value: null, label: "— Sin info" },
  { value: "m5", label: "M5", variant: "amber" },
  { value: "m2", label: "M2", variant: "amber" },
  { value: "sin-confirmacion", label: "Sin confirmación", variant: "red" },
];

const row = { display: "flex", flexWrap: "wrap", gap: 14 } as const;

/** Pestaña "Trade": datos de ejecución, resultado y confluencias. */
export function TradeTab({ form, set }: Props) {
  const timeInvalid = form.time !== "" && !isValidHHMM(form.time);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Field label="FECHA">
        <input type="date" value={form.date} onChange={e => set("date", e.target.value)}
          style={{ ...textInput, width: "100%", boxSizing: "border-box" }} />
      </Field>
      <Field label="HORA">
        <input value={form.time} onChange={e => set("time", e.target.value)} placeholder="HH:MM"
          aria-invalid={timeInvalid}
          style={{ ...textInput, width: 100, borderColor: timeInvalid ? tint("red", 0.5) : tint("gold", 0.18) }} />
      </Field>

      <div style={row}>
        <Field label="INSTRUMENTO">
          <ChoiceGroup options={INSTRUMENTS} value={form.instrument} onChange={v => v && set("instrument", v)} />
        </Field>
        <Field label="DIRECCIÓN">
          <ChoiceGroup options={SIDES} value={form.side} onChange={v => v && set("side", v)} />
        </Field>
      </div>

      <div style={row}>
        <Field label="RESULTADO">
          <select value={form.outcome} onChange={e => set("outcome", e.target.value as OutcomeDb)} style={selectInput}>
            <option value="unknown">—</option>
            <option value="win">Win</option>
            <option value="loss">Loss</option>
            <option value="be">BE</option>
          </select>
        </Field>
        <Field label="RR">
          <input value={form.rr} onChange={e => set("rr", e.target.value)} placeholder="2.5" inputMode="decimal"
            style={{ ...textInput, width: 80 }} />
        </Field>
        <Field label="SETUP">
          <select value={form.setupTag} onChange={e => set("setupTag", e.target.value as SetupTag)} style={selectInput}>
            <option value="unknown">—</option>
            <option value="A">Setup A</option>
            <option value="B">Setup B</option>
            <option value="none">Sin setup</option>
          </select>
        </Field>
      </div>

      <Field label="PLAN">
        <ChoiceGroup options={PLAN} value={form.followedPlan} onChange={v => v && set("followedPlan", v)} />
      </Field>
      <Field label="CONFIRMACIÓN">
        <ChoiceGroup options={CONFIRMATION} value={form.confirmationCandle} onChange={v => set("confirmationCandle", v)} />
      </Field>
      <Field label="SMT HTF LIQ. A FAVOR" hint="NQ/ES divergen en nivel HTF a favor de mi entrada">
        <ChoiceGroup options={YES_NO_UNKNOWN} value={form.smtStructural} onChange={v => set("smtStructural", v)} />
      </Field>
      <Field label="SMT DE ENTRY · M2/M5" hint="Manipulación en zona antes de confirmar">
        <ChoiceGroup options={YES_NO_UNKNOWN} value={form.smtEntry} onChange={v => set("smtEntry", v)} />
      </Field>
      <Field label="AMD PREVIO A ENTRY" hint="Acumulación / Manipulación antes de entrar">
        <ChoiceGroup options={YES_NO_UNKNOWN} value={form.amdPresented} onChange={v => set("amdPresented", v)} />
      </Field>

      <Field label="NOTA">
        <textarea value={form.note} onChange={e => set("note", e.target.value)} rows={4}
          style={{ ...textInput, height: "auto", width: "100%", padding: 12, fontWeight: 500, resize: "vertical", lineHeight: 1.7, fontFamily: "inherit", boxSizing: "border-box" }} />
      </Field>
    </div>
  );
}
