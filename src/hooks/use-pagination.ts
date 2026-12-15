"use client";

import { useCallback, useMemo, useState } from "react";
import { paginate } from "@/lib/pagination";

/** Pagination côté client (1-indexée), par exemple pour les tableaux d'administration. */
export function usePagination<T>(items: readonly T[], perPage: number, initialPage = 1) {
  const [requestedPage, setRequestedPage] = useState(initialPage);
  const page = useMemo(
    () => paginate(items, requestedPage, perPage),
    [items, requestedPage, perPage],
  );

  const next = useCallback(() => setRequestedPage(page.page + 1), [page.page]);
  const previous = useCallback(() => setRequestedPage(page.page - 1), [page.page]);
  const reset = useCallback(() => setRequestedPage(1), []);

  return { ...page, setRequestedPage, next, previous, reset };
}
