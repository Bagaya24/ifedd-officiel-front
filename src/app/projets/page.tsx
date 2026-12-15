
import { SquaresFourIcon } from "@phosphor-icons/react/dist/ssr";
import { ProjectCard } from "@/components/projects/project-card";
import {
    ProjectFilters,
    parseProjectFilter,
    summaryLabel,
} from "@/components/projects/project-filters";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getProjects } from "@/data/projects";
import { FILTER_TO_STATUT } from "@/lib/project-statut";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata = buildMetadata({
    title: "Projets",
    description: "Les projets menés par l’IFEDD en République démocratique du Congo.",
    path: "/projets",
});

const RANK = { en_cours: 0, planifie: 1, termine: 2 } as const;

export default async function ProjetsPage({
    searchParams,
}: {
    readonly searchParams: Promise<{ statut?: string | string[] }>;
}) {
    const { statut } = await searchParams;
    const filter = parseProjectFilter(statut);
    const projects = await getProjects();

    const counts = {
        all: projects.length,
        ongoing: projects.filter((p) => p.statut === "en_cours").length,
        upcoming: projects.filter((p) => p.statut === "planifie").length,
        finished: projects.filter((p) => p.statut === "termine").length,
    };

    const visible =
        filter === "all"
            ? [...projects]
            : projects.filter((p) => p.statut === FILTER_TO_STATUT[filter]);

    visible.sort(
        (a, b) =>
            RANK[a.statut] - RANK[b.statut] ||
            (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
    );

    return (
        <>
            <PageHeader title="Projets" description="Ce que l’IFEDD construit avec les communautés, projet après projet.">
                <ProjectFilters active={filter} counts={counts} />
                <p className="mt-5 text-sm text-slate-600">{summaryLabel(filter, visible.length)}</p>
            </PageHeader>

            <section className="px-5 pb-28 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-6xl">
                    {visible.length === 0 ? (
                        filter === "all" ? (
                            <EmptyState
                                icon={<SquaresFourIcon size={30} weight="duotone" aria-hidden="true" />}
                                title="Aucun projet publié pour l’instant"
                                description="Les projets de l’IFEDD apparaîtront ici dès leur publication."
                            />
                        ) : (
                            <EmptyState
                                icon={<SquaresFourIcon size={30} weight="duotone" aria-hidden="true" />}
                                title="Aucun projet dans cette catégorie"
                                description="Essayez une autre catégorie."
                                action={{ label: "Voir tous les projets", href: "/projets" }}
                            />
                        )
                    ) : (
                        <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                            {visible.map((project) => (
                                <li key={project.id}>
                                    <ProjectCard project={project} />
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </>
    );
}