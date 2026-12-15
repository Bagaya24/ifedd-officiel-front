"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/api/browser";
import { queryKeys } from "@/lib/query-keys";
import type { Rapport, RapportCreateInput, ResourceId } from "@/types";

export function useRapports({ initialData }: { initialData?: Rapport[] } = {}) {
  return useQuery({
    queryKey: queryKeys.rapports.list,
    queryFn:async ({ signal }) => (await browserApi.rapports.list({ signal })).items,
    initialData,
  });
}

export function useCreateRapport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RapportCreateInput) => browserApi.rapports.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.rapports.all }),
  });
}

export function useDeleteRapport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: ResourceId) => browserApi.rapports.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.rapports.all }),
  });
}
