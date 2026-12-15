import { cacheTags, endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { REVALIDATE } from "@/lib/constants";
import { toFormData } from "@/lib/form-data";
import { voidSchema } from "@/schemas/common";
import { projectSchema } from "@/schemas/project";
import type { Project, ResourceId } from "@/types";

/** Corps d'écriture (administration) — à formaliser en Zod quand le formulaire existera. */
export interface ProjectWriteInput {
    titre: string;
    resume: string;
    description: string;
    slug?: string;
    statut?: "planifie" | "en_cours" | "termine";
    zone?: string | null;
    date_debut?: string | null;
    date_fin?: string | null;
    publie?: boolean;
    partenaire_ids?: number[];
    notifier?: boolean;
}

export function createProjectsApi(http: HttpClient) {
    const cache = { revalidate: REVALIDATE.content, tags: [cacheTags.projets] };

    return {
        adminList: ({ signal, limit = 50, offset = 0 }: { signal?: AbortSignal; limit?: number; offset?: number } = {}) =>
            http.list<Project>(endpoints.projets.adminList, {
                itemSchema: projectSchema,
                signal,
                auth: true,
                query: { limit, offset },
            }),
        /** Projets publiés, filtrés par statut si demandé. */
        list: (
            { signal, limit = 50, offset = 0, statut }:
                { signal?: AbortSignal; limit?: number; offset?: number; statut?: "planifie" | "en_cours" | "termine" } = {},
        ) =>
            http.list<Project>(endpoints.projets.list, {
                itemSchema: projectSchema,
                next: cache,
                signal,
                query: { statut, limit, offset },
            }),

        /** Détail public par slug. */
        getBySlug: (slug: string, { signal }: { signal?: AbortSignal } = {}) =>
            http.get(endpoints.projets.detail(slug), { schema: projectSchema, next: cache, signal }),

        // --- administration ---
        create: (input: ProjectWriteInput) =>
            http.post(endpoints.projets.create, input, { schema: projectSchema, auth: true }),

        update: (projetId: ResourceId, input: Partial<ProjectWriteInput>) =>
            http.patch(endpoints.projets.update(projetId), input, {
                schema: projectSchema,
                auth: true,
            }),

        remove: (projetId: ResourceId) =>
            http.delete(endpoints.projets.remove(projetId), { schema: voidSchema, auth: true }),

        setCover: (projetId: ResourceId, file: File) =>
            http.put(endpoints.projets.cover(projetId), toFormData({ image: file }), {
                schema: projectSchema,
                auth: true,
            }),

    };
}

export type ProjectsApi = ReturnType<typeof createProjectsApi>;