import { useCallback, useEffect, useState } from "react";
import { deleteTrade, listTradesSince, updateTrade, type TradePatch } from "@/lib/tradesDb";
import { LS_TRADES_CACHE_KEY, safeJsonParse } from "@/lib/journalStorage";
import type { TradeEntry } from "@/lib/types";
import { useSupabaseClient } from "./useSupabaseClient";

function readCache(): TradeEntry[] {
  if (typeof window === "undefined") return [];
  return safeJsonParse<TradeEntry[]>(localStorage.getItem(LS_TRADES_CACHE_KEY), []);
}

function writeCache(trades: TradeEntry[]) {
  try {
    localStorage.setItem(LS_TRADES_CACHE_KEY, JSON.stringify(trades));
  } catch {
    // caché lleno o deshabilitado: no es crítico
  }
}

/**
 * Trades del usuario logueado.
 * Pinta primero desde la caché local y después sincroniza con Supabase
 * (stale-while-revalidate). Las mutaciones actualizan base, estado y caché.
 */
export function useTrades() {
  const supabase = useSupabaseClient();
  const [trades, setTrades] = useState<TradeEntry[]>(readCache);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const uid = data.session?.user?.id;
        if (!uid || !alive) return;
        setUserId(uid);

        const fresh = (await listTradesSince(uid, 0, 500)) as TradeEntry[];
        if (!alive) return;
        fresh.sort((a, b) => a.createdAt - b.createdAt);
        setTrades(fresh);
        writeCache(fresh);
      } catch (e) {
        console.error("No se pudieron cargar los trades:", e);
      }
    })();

    return () => { alive = false; };
  }, [supabase]);

  const commit = useCallback((update: (prev: TradeEntry[]) => TradeEntry[]) => {
    setTrades(prev => {
      const next = update(prev);
      writeCache(next);
      return next;
    });
  }, []);

  const saveTrade = useCallback(async (id: string, patch: TradePatch) => {
    await updateTrade(id, patch);
    commit(prev => prev.map(t => (t.id === id ? { ...t, ...patch } : t)));
  }, [commit]);

  const removeTrade = useCallback(async (id: string) => {
    if (!userId) throw new Error("Sin sesión");
    await deleteTrade(userId, id);
    commit(prev => prev.filter(t => t.id !== id));
  }, [commit, userId]);

  return { ready: supabase !== null, trades, saveTrade, removeTrade };
}
