"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/api/browser";
import { queryKeys } from "@/lib/query-keys";
import type { Photo, PhotoCreateInput, ResourceId } from "@/types";

export function usePhotos({ initialData }: { initialData?: Photo[] } = {}) {
  return useQuery({
    queryKey: queryKeys.gallery.list,
    queryFn: async ({ signal }) => (await browserApi.gallery.list({ signal })).items,
    initialData,
  });
}

export function useCreatePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PhotoCreateInput) => browserApi.gallery.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.gallery.all }),
  });
}

export function useDeletePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: ResourceId) => browserApi.gallery.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.gallery.all }),
  });
}
