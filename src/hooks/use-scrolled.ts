"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Vrai quand la page a défié de plus 'threshold' pixels
 */
export function useScrolled(threshold = 8): boolean {
    const subscribe = useCallback((callback: () => void) => {
        window.addEventListener("scroll", callback, { passive: true });
        return () => window.removeEventListener("scroll", callback);
    }, []);

    return useSyncExternalStore(
        subscribe,
        () => window.scrollY > threshold,
        () => false
    );
}