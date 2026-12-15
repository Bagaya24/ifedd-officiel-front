"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/api/browser";
import type { OffreWriteInput } from "@/api/offres";
import { queryKeys } from "@/lib/query-keys";
import type { ResourceId } from "@/types";

export function useOffresAdmin() {
    return useQuery({
        queryKey: queryKeys.offres.list,
        queryFn: async ({ signal }) => (await browserApi.offres.adminList({ signal })).items,
    });
}

export function useCreateOffre() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (input: OffreWriteInput) => browserApi.offres.create(input),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.offres.all }),
    });
}

export function useUpdateOffre() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, input }: { id: ResourceId; input: Partial<OffreWriteInput> }) =>
            browserApi.offres.update(id, input),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.offres.all }),
    });
}

export function useDeleteOffre() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: ResourceId) => browserApi.offres.remove(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.offres.all }),
    });
}

export function usePublishOffre() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: ResourceId) => browserApi.offres.publish(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.offres.all }),
    });
}

export function useCloseOffre() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: ResourceId) => browserApi.offres.close(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.offres.all }),
    });
}