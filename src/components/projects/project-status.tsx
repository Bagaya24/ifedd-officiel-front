import { cn } from "@/lib/cn";
import { STATUT_LABEL, type ProjectStatut } from "@/lib/project-statut";

const DOT: Record<ProjectStatut, string> = {
    en_cours: "bg-emerald-500",
    planifie: "bg-sun",
    termine: "bg-slate-400",
};

const LIGHT: Record<ProjectStatut, string> = {
    en_cours: "border-emerald-600/25 bg-emerald-50 text-emerald-800",
    planifie: "border-amber-600/25 bg-amber-50 text-amber-800",
    termine: "border-slate-300 bg-slate-100 text-slate-600",
};

interface ProjectStatusProps {
    readonly statut: ProjectStatut;
    readonly tone?: "light" | "dark";
    readonly className?: string;
}

export function ProjectStatus({ statut, tone = "light", className }: ProjectStatusProps) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium",
                tone === "dark" ? "border-white/20 bg-white/10 text-white" : LIGHT[statut],
                className,
            )}
        >
            <span className="relative flex size-2" aria-hidden="true">
                {statut === "en_cours" && (
                    <span
                        className={cn(
                            "absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none",
                            DOT[statut],
                        )}
                    />
                )}
                <span className={cn("relative inline-flex size-2 rounded-full", DOT[statut])} />
            </span>
            {STATUT_LABEL[statut]}
        </span>
    );
}