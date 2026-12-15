"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/api/browser";
import { queryKeys } from "@/lib/query-keys";
import type { ResourceId, StatutCandidature } from "@/types";

export function useCandidatures(offreId: number | null) {
    return useQuery({
        queryKey: [...queryKeys.candidatures.list, offreId],
        queryFn: async ({ signal }) => (await browserApi.candidature.adminList(offreId!, { signal })).items,
        enabled: offreId !== null,
    });
}

export function useUpdateCandidatureStatut() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, statut }: { id: ResourceId; statut: StatutCandidature }) =>
            browserApi.candidature.updateStatut(id, statut),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.candidatures.all }),
    });
}

export function useDeleteCandidature() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: ResourceId) => browserApi.candidature.remove(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.candidatures.all }),
    });
}