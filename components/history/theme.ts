// Paleta del historial. Centralizada para no repetir rgba() por todos lados.

import type { CSSProperties } from "react";
import type { OutcomeDb } from "@/lib/types";

const RGB = {
  green: "74,158,106",
  red: "184,85,85",
  amber: "200,146,58",
  blue: "74,126,184",
  gold: "180,140,80",
} as const;

export type Hue = keyof typeof RGB;

/** Color base con alpha: tint("green", 0.1) → rgba(74,158,106,0.1) */
export const tint = (hue: Hue, alpha: number) => `rgba(${RGB[hue]},${alpha})`;

/** Texto crema con distintas opacidades. */
export const ink = (alpha: number) => `rgba(232,224,208,${alpha})`;

export const COLOR = {
  green: "#7dcb9a",
  red: "#e08888",
  amber: "#c8923a",
  blue: "#85b0e0",
  sky: "#85cef0",
  violet: "#c0a0f0",
  bg: "#0c0a07",
} as const;

export type ToneStyle = { color: string; bg: string; border: string };

/** Juego color/fondo/borde para un tono, con alphas configurables. */
export function tone(hue: Hue, bgAlpha = 0.08, borderAlpha = 0.3): ToneStyle {
  const color = hue === "gold" ? COLOR.amber : COLOR[hue];
  return { color, bg: tint(hue, bgAlpha), border: tint(hue, borderAlpha) };
}

export const NEUTRAL: ToneStyle = { color: ink(0.35), bg: "rgba(255,255,255,0.04)", border: tint("gold", 0.12) };

export function outcomeTone(k: OutcomeDb): ToneStyle {
  if (k === "win") return tone("green", 0.12, 0.35);
  if (k === "loss") return tone("red", 0.12, 0.35);
  if (k === "be") return tone("amber", 0.1, 0.3);
  return NEUTRAL;
}

/** Verde ≥ 55%, rojo ≤ 40%, ámbar en el medio. */
export function winrateColor(wr: number): string {
  return wr >= 55 ? COLOR.green : wr <= 40 ? COLOR.red : COLOR.amber;
}

export function netColor(n: number): string {
  return n >= 0 ? COLOR.green : COLOR.red;
}

/** "+1.50" / "-1.00" */
export function signed(n: number, digits = 2): string {
  return `${n >= 0 ? "+" : ""}${n.toFixed(digits)}`;
}

export const card: CSSProperties = {
  background: "rgba(10,8,5,0.82)",
  border: `1px solid ${tint("gold", 0.14)}`,
  borderRadius: 16,
  padding: "18px 20px",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
};

export type PillVariant = "default" | "green" | "red" | "amber" | "sky" | "violet";

const PILL_COLORS: Record<PillVariant, { b: string; bg: string; t: string }> = {
  default: { b: tint("gold", 0.35), bg: tint("amber", 0.08), t: COLOR.amber },
  green: { b: tint("green", 0.5), bg: tint("green", 0.12), t: COLOR.green },
  red: { b: tint("red", 0.5), bg: tint("red", 0.12), t: COLOR.red },
  amber: { b: tint("amber", 0.5), bg: tint("amber", 0.1), t: COLOR.amber },
  sky: { b: "rgba(100,180,230,0.5)", bg: "rgba(100,180,230,0.12)", t: COLOR.sky },
  violet: { b: "rgba(160,120,220,0.5)", bg: "rgba(160,120,220,0.12)", t: COLOR.violet },
};

/** Estilo de botón tipo "pill" (toggle). */
export function pill(active = false, variant: PillVariant = "default"): CSSProperties {
  const c = PILL_COLORS[variant];
  return {
    height: 32,
    padding: "0 14px",
    borderRadius: 999,
    cursor: "pointer",
    border: `1px solid ${active ? c.b : tint("gold", 0.12)}`,
    background: active ? c.bg : "rgba(255,255,255,0.02)",
    color: active ? c.t : ink(0.35),
    fontSize: 11,
    fontWeight: 700,
    transition: "all 0.15s",
    whiteSpace: "nowrap",
  };
}

export const inputStyle: CSSProperties = {
  height: 32,
  padding: "0 10px",
  borderRadius: 10,
  border: `1px solid ${tint("gold", 0.12)}`,
  background: "rgba(0,0,0,0.3)",
  color: ink(0.5),
  fontSize: 11,
  outline: "none",
};
