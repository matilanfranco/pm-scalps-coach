import type { CSSProperties, ReactNode } from "react";
import { ink, pill, tint, type PillVariant } from "../theme";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 800, color: ink(0.28), marginBottom: hint ? 4 : 6, letterSpacing: "0.15em" }}>{label}</div>
      {hint && <div style={{ fontSize: 9, color: ink(0.2), marginBottom: 6 }}>{hint}</div>}
      {children}
    </div>
  );
}

export type Choice<T> = { value: T; label: string; variant?: PillVariant };

/**
 * Botones de opción única.
 * Con `toggleable`, volver a tocar la opción activa la deselecciona (vuelve a null).
 */
export function ChoiceGroup<T extends string | boolean | null>({ options, value, onChange, toggleable = false }: {
  options: Choice<T>[];
  value: T | null;
  onChange: (v: T | null) => void;
  toggleable?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {options.map(o => {
        const active = value === o.value;
        return (
          <button key={String(o.value)} type="button" aria-pressed={active}
            onClick={() => onChange(toggleable && active ? null : o.value)}
            style={pill(active, o.variant)}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const textInput: CSSProperties = {
  height: 36,
  padding: "0 12px",
  borderRadius: 10,
  border: `1px solid ${tint("gold", 0.18)}`,
  background: "rgba(0,0,0,0.35)",
  color: ink(0.9),
  fontSize: 13,
  fontWeight: 600,
  outline: "none",
};

export const selectInput: CSSProperties = {
  ...textInput,
  padding: "0 10px",
  background: "rgba(0,0,0,0.4)",
  color: ink(0.8),
  fontSize: 12,
  fontWeight: 700,
};

export const YES_NO_UNKNOWN: Choice<boolean | null>[] = [
  { value: null, label: "— Sin info" },
  { value: true, label: "Sí", variant: "green" },
  { value: false, label: "No", variant: "red" },
];

export const SI_NO: Choice<"si" | "no">[] = [
  { value: "si", label: "Sí", variant: "green" },
  { value: "no", label: "No", variant: "red" },
];

export const UP_DOWN: Choice<"alcista" | "bajista">[] = [
  { value: "alcista", label: "Alcista", variant: "green" },
  { value: "bajista", label: "Bajista", variant: "red" },
];
