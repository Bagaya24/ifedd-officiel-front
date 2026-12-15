import "server-only";
import { cache } from "react";
import { serverApi } from "@/api/server";
import { safely } from "@/lib/safe";
import type { Project } from "@/types";

/** Tous les projets publiés (jusqu'à 50, max du backend). */
export const getProjects = cache(async (): Promise<Project[]> =>
    (await safely(() => serverApi.projects.list({ limit: 50 }), { items: [] as Project[], total: 0 }, "projets")).items,
);
export async function getOngoingProjects(): Promise<Project[]> {
    return (await getProjects()).filter((project) => project.statut === "en_cours");
}

export async function getUpcomingProjects(): Promise<Project[]> {
    return (await getProjects()).filter((project) => project.statut === "planifie");
}

export async function getFinishedProjects(): Promise<Project[]> {
    return (await getProjects()).filter((project) => project.statut === "termine");
}

/** Détail public par slug. */
export async function getProjectBySlug(slug: string): Promise<Project | null> {
    return await safely(() => serverApi.projects.getBySlug(slug), null, "projet");
}

/** À mettre en avant sur une fiche : en cours d'abord, puis les plus récemment publiés. */
export async function getRelatedProjects(project: Project, limit = 3): Promise<Project[]> {
    const rank = (p: Project) => (p.statut === "en_cours" ? 0 : p.statut === "planifie" ? 1 : 2);
    return (await getProjects())
        .filter((p) => p.slug !== project.slug)
        .sort((a, b) => rank(a) - rank(b) || (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
        .slice(0, limit);
}