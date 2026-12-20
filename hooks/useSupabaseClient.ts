import { useSyncExternalStore } from "react";
import { getSupabaseClient } from "@/lib/supabaseClient";

const noopSubscribe = () => () => {};

/**
 * Cliente de Supabase solo del lado del navegador.
 * Devuelve null durante SSR y en la hidratación, y el cliente (singleton) después.
 */
export function useSupabaseClient() {
  return useSyncExternalStore(noopSubscribe, getSupabaseClient, () => null);
}
