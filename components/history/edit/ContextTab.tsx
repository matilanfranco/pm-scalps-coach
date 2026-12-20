import type { ReactNode } from "react";
import { LEVEL_LABELS, type AmDir, type AmReac, type LevelLabel } from "@/lib/types";
import type { EditTradeForm } from "@/lib/editTradeForm";
import { ink, tint } from "../theme";
import { ChoiceGroup, Field, SI_NO, UP_DOWN, type Choice } from "./fields";

type Props = {
  form: EditTradeForm;
  set: <K extends keyof EditTradeForm>(key: K, value: EditTradeForm[K]) => void;
};

const LEVELS: Choice<NonNullable<LevelLabel>>[] = LEVEL_LABELS.map(l => ({ value: l, label: l }));
const REACTIONS: Choice<NonNullable<AmReac>>[] = [
  { value: "absorbio", label: "Absorbió", variant: "amber" },
  { value: "acepto", label: "Aceptó", variant: "green" },
];
const AM_DIRECTIONS: Choice<NonNullable<AmDir>>[] = [
  ...UP_DOWN,
  { value: "sin-dir", label: "Sin dir.", variant: "amber" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ fontSize: 11, fontWeight: 800, color: tint("amber", 0.6), letterSpacing: "0.1em" }}>{title}</div>
      {children}
    </div>
  );
}

const Divider = () => <div style={{ height: 1, background: tint("gold", 0.09) }} />;

/** Sweep de un nivel HTF: ¿hubo? → qué nivel → cómo reaccionó. */
function SweepFields({ question, levelLabel, answer, level, reaction, onAnswer, onLevel, onReaction }: {
  question: string;
  levelLabel: string;
  answer: "si" | "no" | null;
  level: LevelLabel;
  reaction: AmReac;
  onAnswer: (v: "si" | "no" | null) => void;
  onLevel: (v: LevelLabel) => void;
  onReaction: (v: AmReac) => void;
}) {
  return (
    <>
      <Field label={question}>
        <ChoiceGroup options={SI_NO} value={answer} onChange={onAnswer} toggleable />
      </Field>
      {answer === "si" && (
        <>
          <Field label={levelLabel}>
            <ChoiceGroup options={LEVELS} value={level} onChange={onLevel} toggleable />
          </Field>
          <Field label="REACCIÓN">
            <ChoiceGroup options={REACTIONS} value={reaction} onChange={onReaction} toggleable />
          </Field>
        </>
      )}
    </>
  );
}

/** Pestaña "Contexto ICT": las mismas 3 secciones que el pretrade. */
export function ContextTab({ form, set }: Props) {
  return (
    <div style={{ display: "grid", gap: 22, color: ink(0.8) }}>
      <Section title="1 · CONTEXTO APERTURA">
        <SweepFields
          question="¿HUBO SWEEP HTF EN LA APERTURA?" levelLabel="NIVEL MÁS IMPORTANTE"
          answer={form.amSweep} level={form.amSweepNivel} reaction={form.amReac}
          onAnswer={v => set("amSweep", v)} onLevel={v => set("amSweepNivel", v)} onReaction={v => set("amReac", v)}
        />
        <Divider />
        <Field label="DIRECCIÓN DE LA AM">
          <ChoiceGroup options={AM_DIRECTIONS} value={form.amDir} onChange={v => set("amDir", v)} toggleable />
        </Field>
        <Field label="HTF H1/H4">
          <ChoiceGroup options={UP_DOWN} value={form.htfStruct} onChange={v => set("htfStruct", v)} toggleable />
        </Field>
      </Section>

      <Section title="2 · ESTADO ACTUAL DE SESIÓN">
        <SweepFields
          question="¿SE TOMÓ NIVEL HTF EN LA SESIÓN?" levelLabel="NIVEL MÁS RECIENTE"
          answer={form.pmSweep} level={form.pmSweepNivel} reaction={form.pmReac}
          onAnswer={v => set("pmSweep", v)} onLevel={v => set("pmSweepNivel", v)} onReaction={v => set("pmReac", v)}
        />
        <Divider />
        <Field label="ESTRUCTURA M15 AHORA">
          <ChoiceGroup options={UP_DOWN} value={form.m15Struct} onChange={v => set("m15Struct", v)} toggleable />
        </Field>
      </Section>

      <Section title="3 · UPDATE DELIVERY">
        <Field label="¿HAY CISD M15 ACTIVO?">
          <ChoiceGroup options={SI_NO} value={form.hasCisd} onChange={v => set("hasCisd", v)} toggleable />
        </Field>
        {form.hasCisd === "si" && (
          <Field label="CISD M15 DIRECCIÓN">
            <ChoiceGroup options={UP_DOWN} value={form.cisdDir} onChange={v => set("cisdDir", v)} toggleable />
          </Field>
        )}
      </Section>
    </div>
  );
}
