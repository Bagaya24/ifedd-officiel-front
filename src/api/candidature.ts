import { endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { voidSchema } from "@/schemas/common";
import {
    candidatureCreatedSchema,
    candidatureListItemSchema,
    candidatureReadSchema,
    documentUrlSchema,
    type StatutCandidature,
} from "@/schemas/candidature";
import type { Candidature, ResourceId } from "@/types";

export function createCandidatureApi(http: HttpClient) {
    return {
        submit: (slug: string, formData: FormData, turnstileToken?: string) =>
            http.post(endpoints.offres.candidature(slug), formData, {
                schema: candidatureCreatedSchema,
                headers: turnstileToken ? { "X-Turnstile-Token": turnstileToken } : undefined,
            }),

        adminList: (
            offreId: ResourceId,
            { signal, limit = 50, offset = 0, statut }:
                { signal?: AbortSignal; limit?: number; offset?: number; statut?: StatutCandidature } = {},
        ) =>
            http.list<Candidature>(endpoints.candidatures.adminList(offreId), {
                itemSchema: candidatureListItemSchema,
                signal,
                auth: true,
                query: { statut, limit, offset },
            }),

        adminGet: (candidatureId: ResourceId, { signal }: { signal?: AbortSignal } = {}) =>
            http.get(endpoints.candidatures.adminDetail(candidatureId), {
                schema: candidatureReadSchema,
                auth: true,
                signal,
            }),

        updateStatut: (candidatureId: ResourceId, statut: StatutCandidature) =>
            http.patch(endpoints.candidatures.updateStatut(candidatureId), { statut }, {
                schema: candidatureReadSchema,
                auth: true,
            }),

        getDocumentUrl: (candidatureId: ResourceId, documentId: ResourceId) =>
            http.get(endpoints.candidatures.documentUrl(candidatureId, documentId), {
                schema: documentUrlSchema,
                auth: true,
            }),

        remove: (candidatureId: ResourceId) =>
            http.delete(endpoints.candidatures.remove(candidatureId), { schema: voidSchema, auth: true }),
    };
}

export type CandidatureApi = ReturnType<typeof createCandidatureApi>;