"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { z } from "zod";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback); // modifications venant d'un autre onglet
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // stockage indisponible (navigation privée, quota…)
  }
}

function parseValue<T>(raw: string | null, fallback: T, schema: z.ZodType<T>): T {
  if (raw === null) return fallback;
  try {
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

/**
 * `localStorage` réactif, sûr pour le SSR (valeur `fallback` au rendu serveur et à l'hydratation)
 * et validé par un schéma Zod : une donnée corrompue retombe sur `fallback`.
 *
 * `fallback` doit être une référence STABLE (constante de module), sinon la valeur est recalculée à chaque rendu.
 */
export function useLocalStorage<T>(key: string, fallback: T, schema: z.ZodType<T>) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );

  const value = useMemo(() => parseValue(raw, fallback, schema), [raw, fallback, schema]);

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const previous = parseValue(readRaw(key), fallback, schema);
      const resolved = typeof next === "function" ? (next as (previous: T) => T)(previous) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Écriture impossible : l'état reste cohérent, simplement non persisté.
      }
      listeners.forEach((listener) => listener());
    },
    [key, fallback, schema],
  );

  return [value, setValue] as const;
}
