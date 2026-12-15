import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

interface ProjectProgressProps {
    /** Avancement en %, tel que calculé par `getProjectTimeline`. */
    readonly progress: number;
    /** Précision sous la barre (« Il reste 4 mois »). */
    readonly detail?: string | null;
    readonly tone?: "light" | "dark";
    readonly className?: string;
}

/**
 * Avancement d'un projet : une barre, pas un anneau (langage déjà posé sur l'accueil).
 * Placée dans un `Reveal`, elle se remplit à l'entrée dans l'écran — CSS seul,
 * et rien ne bouge en `prefers-reduced-motion`.
 */
export function ProjectProgress({ progress, detail, tone = "light", className }: ProjectProgressProps) {
    const value = Math.min(100, Math.max(0, Math.round(progress)));

    return (
        <div className={className}>
            <div
                className={cn(
                    "flex items-baseline justify-between gap-4 text-sm",
                    tone === "dark" ? "text-white/70" : "text-slate-600",
                )}
            >
                <span>Avancement</span>
                <span className={cn("font-semibold tabular-nums", tone === "dark" ? "text-white" : "text-navy-950")}>
                    {value} %
                </span>
            </div>
            <div
                role="progressbar"
                aria-label="Avancement du projet"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={value}
                className={cn(
                    "mt-2 h-1.5 overflow-hidden rounded-full",
                    tone === "dark" ? "bg-white/15" : "bg-navy-900/10",
                )}
            >
                <div
                    className={cn(
                        "progress-fill h-full rounded-full",
                        tone === "dark" ? "bg-sun" : "bg-brand-600",
                    )}
                    style={{ "--pct": `${value}%` } as CSSProperties}
                />
            </div>
            {detail && (
                <p className={cn("mt-2 text-sm", tone === "dark" ? "text-white/70" : "text-slate-600")}>
                    {detail}
                </p>
            )}
        </div>
    );
}