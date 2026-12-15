"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface RevealProps {
    readonly children: ReactNode;
    /** `up` : fondu + légère montée. `image` : découpe qui s'ouvre + zoom arrière. */
    readonly variant?: "up" | "image";
    /** Délai en millisecondes. */
    readonly delay?: number;
    readonly className?: string;
}

/**
 * Révélation à l'entrée dans l'écran, une seule fois.
 * Amélioration progressive : sans JavaScript ou avec `prefers-reduced-motion`, le contenu est
 * visible tel quel. L'état est posé directement sur le DOM (pas de re-rendu React).
 */
export function Reveal({ children, variant = "up", delay = 0, className }: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9) return; // déjà à l'écran : on ne le cache pas

        element.dataset.state = "hidden";
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    element.dataset.state = "shown";
                    observer.disconnect();
                }
            },
            { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            data-reveal={variant}
            style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
            className={cn(className)}
        >
            {children}
        </div>
    );
}