import { useState } from "react";
import { getTodayKey } from "@/lib/helpers";
import { LS_OBJECTIVE_KEY, safeJsonParse } from "@/lib/journalStorage";
import { COLOR, card, ink, tint } from "./theme";

type ObjectivesByDay = Record<string, string>;

function readObjectives(): ObjectivesByDay {
  if (typeof window === "undefined") return {};
  return safeJsonParse<ObjectivesByDay>(localStorage.getItem(LS_OBJECTIVE_KEY), {});
}

const labelStyle = { fontSize: 9, fontWeight: 800, letterSpacing: "0.18em", color: tint("amber", 0.45) } as const;

/** Objetivo HTF del día, guardado localmente por fecha. */
export function DailyObjective() {
  const [today] = useState(getTodayKey);
  const [objective, setObjective] = useState(() => readObjectives()[today] ?? "");
  const [saved, setSaved] = useState(() => Boolean(readObjectives()[today]));
  const [editing, setEditing] = useState(false);

  function save() {
    const value = objective.trim();
    if (!value) return;
    try {
      localStorage.setItem(LS_OBJECTIVE_KEY, JSON.stringify({ ...readObjectives(), [today]: value }));
    } catch {}
    setSaved(true);
    setEditing(false);
  }

  if (saved && !editing) {
    return (
      <div style={{ ...card, marginBottom: 12, display: "flex", alignItems: "center", gap: 14, padding: "12px 18px" }}>
        <div>
          <div style={{ ...labelStyle, marginBottom: 3 }}>OBJETIVO HTF HOY</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: ink(0.8) }}>{objective}</div>
        </div>
        <button onClick={() => setEditing(true)} style={{ marginLeft: "auto", fontSize: 11, color: tint("amber", 0.5), background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>
          Editar
        </button>
      </div>
    );
  }

  return (
    <div style={{ ...card, marginBottom: 12, padding: "14px 18px" }}>
      <div style={{ ...labelStyle, marginBottom: 8 }}>OBJETIVO HTF HOY</div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={objective}
          onChange={e => setObjective(e.target.value)}
          onKeyDown={e => e.key === "Enter" && save()}
          placeholder="Ej: PDL de NQ pendiente + London H de ES…"
          autoFocus={editing}
          aria-label="Objetivo HTF de hoy"
          style={{ flex: 1, height: 34, padding: "0 12px", borderRadius: 10, border: `1px solid ${tint("gold", 0.2)}`, background: "rgba(0,0,0,0.3)", color: ink(0.85), fontSize: 12, fontWeight: 600, outline: "none", fontFamily: "inherit" }}
        />
        <button onClick={save} style={{ height: 34, padding: "0 16px", borderRadius: 999, border: `1px solid ${tint("amber", 0.4)}`, background: tint("amber", 0.09), color: COLOR.amber, fontSize: 11, fontWeight: 800, cursor: "pointer" }}>
          Guardar
        </button>
      </div>
      {editing && (
        <button onClick={() => setEditing(false)} style={{ marginTop: 6, fontSize: 11, color: ink(0.3), background: "none", border: "none", cursor: "pointer" }}>
          Cancelar
        </button>
      )}
    </div>
  );
}
