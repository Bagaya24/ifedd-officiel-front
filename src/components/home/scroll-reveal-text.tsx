"use client";

import { Fragment, useEffect, useMemo, useRef, type CSSProperties } from "react";
import type { TextSegment } from "@/config/home";
import { cn } from "@/lib/cn";

interface ScrollRevealTextProps {
    readonly segments: readonly TextSegment[];
    readonly className?: string;
}

interface Piece {
    value: string;
    isWord: boolean;
    emphasis: boolean;
    wordIndex: number;
}

/** Découpe en mots en conservant les espaces et la ponctuation collée aux segments voisins. */
function toPieces(segments: readonly TextSegment[]): Piece[] {
    let wordIndex = 0;
    return segments.flatMap((segment) =>
        segment.text
            .split(/(\s+)/)
            .filter((value) => value !== "")
            .map((value) => 
            {
                const isWord =  !/^\s+$/.test(value);
                return {
                    value,
                    isWord,
                    emphasis: Boolean(segment.emphasis),
                    wordIndex: isWord ? wordIndex++ : -1,
                }
            })
    )
}

/**
 * Paragraphe dont les mots se « remplissent » au fil du défilement.
 * Un seul écouteur de scroll, actif uniquement quand le paragraphe est à l'écran, qui ne met à
 * jour qu'une variable CSS (`--p`). Sans JavaScript ou en `prefers-reduced-motion` : texte complet.
 */
export function ScrollRevealText({ segments, className }: ScrollRevealTextProps) {
    const ref = useRef<HTMLParagraphElement>(null);
    const pieces = useMemo(() => toPieces(segments), [segments]);
    const wordCount = useMemo(() => pieces.filter((piece) => piece.isWord).length, [pieces]);

    useEffect(() => {
        const element = ref.current;
        if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const { top, height } = element.getBoundingClientRect();
            const vh = window.innerHeight;
            // 0 quand le paragraphe entre par le bas, 1 quand il a dépassé le milieu de l'écran.
            const progress = (vh * 0.85 - top) / (vh * 0.3 + height);
            element.style.setProperty("--p", Math.min(1, Math.max(0, progress)).toFixed(3));
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        let listening = false;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting && !listening) {
                listening = true;
                window.addEventListener("scroll", onScroll, { passive: true });
                window.addEventListener("resize", onScroll);
                update();
            } else if (!entry?.isIntersecting && listening) {
                listening = false;
                window.removeEventListener("scroll", onScroll);
                window.removeEventListener("resize", onScroll);
            }
        });

        update();
        element.dataset.scrub = "on";
        observer.observe(element);

        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <p ref={ref} className={className} style={{ "--n": wordCount } as CSSProperties}>
            {pieces.map((piece, index) => {
                if (!piece.isWord) return <Fragment key={index}>{piece.value}</Fragment>;
         
                return (
                    <span
                        key={index}
                        className={cn("scrub-word", piece.emphasis && "font-semibold text-brand-600")}
                        style={{ "--i": piece.wordIndex } as CSSProperties}
                    >
                        {piece.value}
                    </span>
                );
            })}
        </p>
    );
}