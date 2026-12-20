import { useState } from "react";
import type { TradeEntry } from "@/lib/types";
import type { TradePatch } from "@/lib/tradesDb";
import { formToPatch, tradeToForm, type EditTradeForm } from "@/lib/editTradeForm";
import { COLOR, card, ink, tint } from "../theme";
import { ContextTab } from "./ContextTab";
import { TradeTab } from "./TradeTab";

type Tab = "trade" | "contexto";

const TABS: { id: Tab; label: string }[] = [
  { id: "trade", label: "Trade" },
  { id: "contexto", label: "Contexto ICT" },
];

/**
 * Modal de edición. Montarlo con `key={trade.id}` para que el formulario
 * se reinicie al cambiar de trade.
 */
export function EditTradeModal({ trade, onSave, onClose }: {
  trade: TradeEntry;
  onSave: (patch: TradePatch) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<EditTradeForm>(() => tradeToForm(trade));
  const [tab, setTab] = useState<Tab>("trade");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof EditTradeForm>(key: K, value: EditTradeForm[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(formToPatch(form));
    } catch (e) {
      console.error(e);
      alert("No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="edit-trade-title"
      style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(4,3,1,0.88)", backdropFilter: "blur(12px)", padding: 20 }}>
      <div style={{ ...card, width: "100%", maxWidth: 560, maxHeight: "92vh", overflowY: "auto" }}>
        <div id="edit-trade-title" style={{ fontSize: 14, fontWeight: 900, color: ink(0.88), marginBottom: 4 }}>Editar trade</div>
        <div style={{ fontSize: 10, color: ink(0.25), marginBottom: 16 }}>{trade.id.slice(0, 8)}…</div>

        <div role="tablist" style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button key={t.id} role="tab" aria-selected={active} onClick={() => setTab(t.id)} style={{
                height: 30, padding: "0 16px", borderRadius: 999, cursor: "pointer", fontSize: 11, fontWeight: 700,
                border: `1px solid ${active ? tint("amber", 0.45) : tint("gold", 0.12)}`,
                background: active ? tint("amber", 0.09) : "transparent",
                color: active ? COLOR.amber : ink(0.35),
              }}>{t.label}</button>
            );
          })}
        </div>

        {tab === "trade" ? <TradeTab form={form} set={set} /> : <ContextTab form={form} set={set} />}

        <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
          <button onClick={handleSave} disabled={saving} style={{
            flex: 1, height: 40, borderRadius: 999, cursor: "pointer", fontSize: 12, fontWeight: 800,
            border: `1px solid ${tint("amber", 0.38)}`, background: tint("amber", 0.09), color: COLOR.amber,
            opacity: saving ? 0.5 : 1,
          }}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
          <button onClick={onClose} disabled={saving} style={{
            height: 40, padding: "0 18px", borderRadius: 999, cursor: "pointer", fontSize: 12, fontWeight: 700,
            border: `1px solid ${tint("gold", 0.12)}`, background: "transparent", color: ink(0.35),
          }}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
