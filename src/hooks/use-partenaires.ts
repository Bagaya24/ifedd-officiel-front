"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/api/browser";
import { queryKeys } from "@/lib/query-keys";
import type { Partenaire, PartenaireCreateInput, ResourceId } from "@/types";

export function usePartenaires({ initialData }: { initialData?: Partenaire[] } = {}) {
  return useQuery({
    queryKey: queryKeys.partenaires.list,
    queryFn: async ({ signal }) => (await browserApi.partenaires.list({ signal })).items,
    initialData,
  });
}

export function useCreatePartenaire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PartenaireCreateInput) => browserApi.partenaires.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.partenaires.all }),
  });
}

export function useDeletePartenaire() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: ResourceId) => browserApi.partenaires.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.partenaires.all }),
  });
}
