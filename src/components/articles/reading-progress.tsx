"use client";

import { useEffect, useRef } from "react";

/**
 * Fine barre de progression de lecture, collée en haut de l'écran. Elle suit le défilement de
 * l'élément `targetId` ; une seule mise à jour de `transform` par image, aucun re-rendu React.
 */
export function ReadingProgress({ targetId }: { readonly targetId: string }) {
    const barRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bar = barRef.current;
        const target = document.getElementById(targetId);
        if (!bar || !target) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const { top, height } = target.getBoundingClientRect();
            // 0 quand le texte atteint 30 % de la hauteur d'écran, 1 quand sa fin y arrive.
            const progress = (window.innerHeight * 0.3 - top) / Math.max(height, 1);
            bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [targetId]);

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-60 h-1">
            <div ref={barRef} className="h-full origin-left scale-x-0 bg-sun" />
        </div>
    );
}