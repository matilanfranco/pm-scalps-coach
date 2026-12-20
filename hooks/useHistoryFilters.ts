import { useCallback, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  DEFAULT_FILTERS, filtersFromParams, filtersToParams, type HistoryFilters,
} from "@/lib/tradeFilters";

const PAGE_STORAGE_KEY = "history_page";

function initialPage(params: URLSearchParams | null): number {
  const fromUrl = Number(params?.get("p"));
  if (fromUrl > 0) return fromUrl;
  try {
    const saved = Number(sessionStorage.getItem(PAGE_STORAGE_KEY));
    return saved > 0 ? saved : 1;
  } catch {
    return 1;
  }
}

/**
 * Filtros + página del historial, sincronizados con la URL
 * (para poder compartir/volver a una vista filtrada) y la página con sessionStorage.
 */
export function useHistoryFilters() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<HistoryFilters>(() => filtersFromParams(searchParams));
  const [page, setPage] = useState(() => initialPage(searchParams));

  /** Cambiar cualquier filtro vuelve a la página 1. */
  const setFilter = useCallback(<K extends keyof HistoryFilters>(key: K, value: HistoryFilters[K]) => {
    if (filters[key] === value) return;
    setFilters({ ...filters, [key]: value });
    setPage(1);
  }, [filters]);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  useEffect(() => {
    const qs = filtersToParams(filters, page).toString();
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    try { sessionStorage.setItem(PAGE_STORAGE_KEY, String(page)); } catch {}
  }, [filters, page, pathname]);

  return { filters, setFilter, resetFilters, page, setPage };
}
