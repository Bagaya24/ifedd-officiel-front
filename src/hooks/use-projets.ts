"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/api/browser";
import type { ProjectWriteInput } from "@/api/projects";
import { queryKeys } from "@/lib/query-keys";
import type { ResourceId } from "@/types";

export function useProjetsAdmin() {
    return useQuery({
        queryKey: queryKeys.projets.list,
        queryFn: async ({ signal }) => (await browserApi.projets.adminList({ signal })).items,
    });
}

export function useCreateProjet() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (input: ProjectWriteInput) => browserApi.projets.create(input),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.projets.all }),
    });
}

export function useUpdateProjet() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, input }: { id: ResourceId; input: Partial<ProjectWriteInput> }) =>
            browserApi.projets.update(id, input),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.projets.all }),
    });
}

export function useDeleteProjet() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: ResourceId) => browserApi.projets.remove(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.projets.all }),
    });
}

export function useSetProjetCover() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, file }: { id: ResourceId; file: File }) => browserApi.projets.setCover(id, file),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.projets.all }),
    });
}