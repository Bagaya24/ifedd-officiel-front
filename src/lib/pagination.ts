import type { Page } from "@/types";
import { normalizeForSearch } from "./text";

/** Pagination 1-indexée, avec la page demandée ramenée dans les bornes. */
export function paginate<T>(items: readonly T[], page: number, perPage: number): Page<T> {
  const safePerPage = Math.max(1, Math.floor(perPage));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePerPage));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (current - 1) * safePerPage;

  return {
    items: items.slice(start, start + safePerPage),
    page: current,
    perPage: safePerPage,
    totalItems,
    totalPages,
    hasPrevious: current > 1,
    hasNext: current < totalPages,
  };
}

/** Lit un paramètre d'URL `?page=` (valeur absente ou invalide → 1). */
export function parsePageParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

/** Filtre insensible à la casse et aux accents. */
export function filterByText<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string,
): T[] {
  const needle = normalizeForSearch(query);
  if (!needle) return [...items];
  return items.filter((item) => normalizeForSearch(getText(item)).includes(needle));
}

/**
 * Numéros de page à afficher: toujours la première, la dernière et la page courante
 * voisins; 'ellipsis' remplace les trous (un trou d'une seule page affiche )
 */
export function getPageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((page) => pages.add(page));

  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous === 2) items.push(previous + 1);
    else if (page - previous > 2) items.push("ellipsis");
    items.push(page);
    previous = page;
  }
  return items;
}