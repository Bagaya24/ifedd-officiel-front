import { cacheTags, endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { REVALIDATE } from "@/lib/constants";
import { voidSchema } from "@/schemas/common";
import { offreSchema } from "@/schemas/offre";
import type { Offre, ResourceId } from "@/types";

export type TypeContrat = "cdi" | "cdd" | "stage" | "consultance" | "benevolat";

export interface OffreWriteInput {
    titre: string;
    description: string;
    type_contrat: TypeContrat;
    missions?: string;
    profil?: string;
    lieu?: string;
    nb_postes?: number;
    projet_id?: number;
    date_limite?: string;
    lettre_requise?: boolean;
    autres_documents_autorises?: boolean;
}

export function createOffresApi(http: HttpClient) {
    const cache = { revalidate: REVALIDATE.content, tags: [cacheTags.offres] };

    return {
        list: ({ signal, limit = 50, offset = 0, etat }: { signal?: AbortSignal; limit?: number; offset?: number; etat?: "ouverte" | "expiree" } = {}) =>
            http.list<Offre>(endpoints.offres.list, {
                itemSchema: offreSchema,
                next: cache,
                signal,
                query: { etat, limit, offset },
            }),

        getBySlug: (slug: string, { signal }: { signal?: AbortSignal } = {}) =>
            http.get(endpoints.offres.detail(slug), { schema: offreSchema, next: cache, signal }),

        // --- administration ---
        adminList: ({ signal, limit = 50, offset = 0 }: { signal?: AbortSignal; limit?: number; offset?: number } = {}) =>
            http.list<Offre>(endpoints.offres.adminList, {
                itemSchema: offreSchema,
                signal,
                auth: true,
                query: { limit, offset },
            }),

        create: (input: OffreWriteInput) =>
            http.post(endpoints.offres.create, input, { schema: offreSchema, auth: true }),

        update: (offreId: ResourceId, input: Partial<OffreWriteInput>) =>
            http.patch(endpoints.offres.update(offreId), input, { schema: offreSchema, auth: true }),

        publish: (offreId: ResourceId) =>
            http.post(endpoints.offres.publish(offreId), undefined, { schema: offreSchema, auth: true }),

        close: (offreId: ResourceId) =>
            http.post(endpoints.offres.close(offreId), undefined, { schema: offreSchema, auth: true }),

        remove: (offreId: ResourceId) =>
            http.delete(endpoints.offres.remove(offreId), { schema: voidSchema, auth: true }),
    };
}

export type OffresApi = ReturnType<typeof createOffresApi>;