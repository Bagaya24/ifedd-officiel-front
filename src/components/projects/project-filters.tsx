import Link from "next/link";
import { cn } from "@/lib/cn";

/** Filtre courant de la page /projets. */
export type ProjectFilter = "all" | "ongoing" | "upcoming" | "finished";

interface FilterDefinition {
    readonly key: ProjectFilter;
    readonly label: string;
    /** Segment d'URL ; vide pour « Tous » (pas de paramètre). */
    readonly slug: string;
}

export const PROJECT_FILTERS: readonly FilterDefinition[] = [
    { key: "all", label: "Tous", slug: "" },
    { key: "ongoing", label: "En cours", slug: "en-cours" },
    { key: "upcoming", label: "À venir", slug: "a-venir" },
    { key: "finished", label: "Terminés", slug: "termines" },
];

/** `?statut=` → filtre ; valeur absente ou inconnue → « Tous ». */
export function parseProjectFilter(value: string | string[] | undefined): ProjectFilter {
    const raw = Array.isArray(value) ? value[0] : value;
    return PROJECT_FILTERS.find((filter) => filter.slug !== "" && filter.slug === raw)?.key ?? "all";
}

/** URL d'un filtre (« Tous » n'ajoute aucun paramètre). */
export function projectFilterHref(filter: ProjectFilter): string {
    const slug = PROJECT_FILTERS.find((item) => item.key === filter)?.slug ?? "";
    return slug ? `/projets?statut=${slug}` : "/projets";
}

/** « 5 projets », « 3 projets en cours », « 1 projet terminé »… */
export function summaryLabel(filter: ProjectFilter, count: number): string {
    const noun = count > 1 ? "projets" : "projet";

    switch (filter) {
        case "ongoing":
            return `${count} ${noun} en cours`;
        case "upcoming":
            return `${count} ${noun} à venir`;
        case "finished":
            return `${count} ${noun} terminé${count > 1 ? "s" : ""}`;
        default:
            return `${count} ${noun}`;
    }
}

interface ProjectFiltersProps {
    readonly active: ProjectFilter;
    readonly counts: Record<ProjectFilter, number>;
}

/**
 * Filtres en pilules. Ce sont des liens, pas des onglets : le filtrage est fait côté
 * serveur (données déjà en cache), chaque état a son URL et fonctionne sans JavaScript.
 */
export function ProjectFilters({ active, counts }: ProjectFiltersProps) {
    return (
        <nav
            aria-label="Filtrer les projets"
            className="-mx-1.5 -my-1.5 overflow-x-auto px-1.5 py-1.5 scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
            <ul className="flex min-w-max items-center gap-2">
                {PROJECT_FILTERS.map((filter) => {
                    const isActive = filter.key === active;

                    return (
                        <li key={filter.key}>
                            <Link
                                href={projectFilterHref(filter.key)}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "inline-flex h-11 items-center gap-2.5 rounded-full px-5 text-sm font-medium transition-colors motion-reduce:transition-none",
                                    isActive
                                        ? "bg-navy-950 text-white"
                                        : "border border-slate-200 bg-white text-slate-700 hover:border-navy-950 hover:text-navy-950",
                                )}
                            >
                                {filter.label}
                                <span
                                    className={cn(
                                        "tabular-nums",
                                        isActive ? "text-white/55" : "text-slate-500",
                                    )}
                                >
                                    {counts[filter.key]}
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}