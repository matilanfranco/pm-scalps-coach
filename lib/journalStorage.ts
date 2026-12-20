export const LS_TRADES_KEY = "pm_scalps_trades_v1";
export const LS_DAILY_KEY = "pm_scalps_daily_v1";
export const LS_DRAFT_KEY = "pm_scalps_draft_v0";
/** Caché local de los trades de Supabase, para pintar el historial al instante. */
export const LS_TRADES_CACHE_KEY = "trades_cache_v1";
export const LS_OBJECTIVE_KEY = "pm_scalps_objectives_v1";

export function safeJsonParse<T>(raw: string | null, fallback: T): T {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadTrades<T = unknown>(): T[] {
  if (typeof window === "undefined") return [];
  return safeJsonParse<T[]>(localStorage.getItem(LS_TRADES_KEY), []);
}
