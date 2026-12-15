"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * Appelle 'onDismiss' quand l'utilisateur appuie sur Échap ou clique en dehors de
 */
export function useDismiss(
    active: boolean,
    onDimiss: () => void,
    containerRef?: RefObject<HTMLElement | null>,
) {
    const latest = useRef(onDimiss);
    useEffect(() => {
        latest.current = onDimiss;
    });

    useEffect(() => {
        if (!active) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") latest.current();
        };
        const onPointerDown = (event: PointerEvent) => {
            const container = containerRef?.current;
            if (container && event.target instanceof Node && !container.contains(event.target)) {
                latest.current();
            }
        };

        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [active, containerRef]);
}