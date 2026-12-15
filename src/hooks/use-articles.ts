"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/api/browser";
import { queryKeys } from "@/lib/query-keys";
import type {
  Article,
  ArticleCreateInput,
  ArticleUpdateInput,
  CommentCreateInput,
  LikeStatus,
  ResourceId,
} from "@/types";

interface ListOptions {
  initialData?: Article[];
  enabled?: boolean;
}

// ------------------------------------------------------------------ Lecture
export function useArticles({ initialData, enabled }: ListOptions = {}) {
  return useQuery({
    queryKey: queryKeys.articles.list,
     queryFn: async ({ signal }) => (await browserApi.articles.list({ signal })).items,
    initialData,
    enabled,
  });
}

export function useArticleComments(articleId: ResourceId | undefined) {
  return useQuery({
    queryKey: queryKeys.articles.comments(articleId ?? ""),
    queryFn: ({ signal }) => browserApi.articles.comments(articleId as ResourceId, { signal }),
    enabled: articleId !== undefined,
  });
}

export function useAddComment(articleId: ResourceId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CommentCreateInput) => browserApi.articles.addComment(articleId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.articles.comments(articleId) }),
  });
}

// ------------------------------------------------------------------ « J'aime »
/**
 * L'état « j'aime » vient désormais du serveur (`{ count, liked }`, calculé sur l'empreinte
 * du visiteur). Plus de `localStorage` : le backend sait déjà qui a aimé.
 */
export function useArticleLike(articleId: ResourceId) {
  const queryClient = useQueryClient();
  const likesKey = queryKeys.articles.likes(articleId);

  const statusQuery = useQuery({
    queryKey: likesKey,
    queryFn: ({ signal }) => browserApi.articles.likeStatus(articleId, { signal }),
  });

  const mutation = useMutation({
    mutationFn: (liked: boolean) =>
      liked ? browserApi.articles.unlike(articleId) : browserApi.articles.like(articleId),
    onMutate: async (liked) => {
      await queryClient.cancelQueries({ queryKey: likesKey });
      const previous = queryClient.getQueryData<LikeStatus>(likesKey);
      queryClient.setQueryData<LikeStatus>(likesKey, (old) => ({
        count: Math.max(0, (old?.count ?? 0) + (liked ? -1 : 1)),
        liked: !liked,
      }));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous !== undefined) queryClient.setQueryData(likesKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: likesKey }),
  });

  return {
    isLiked: statusQuery.data?.liked ?? false,
    count: statusQuery.data?.count ?? 0,
    isLoading: statusQuery.isLoading,
    isPending: mutation.isPending,
    toggle: () => mutation.mutate(statusQuery.data?.liked ?? false),
  };
}

// ------------------------------------------------------------------ Administration
export function useCreateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ArticleCreateInput) => browserApi.articles.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.articles.all }),
  });
}

export function useUpdateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: ResourceId; input: ArticleUpdateInput }) =>
      browserApi.articles.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.articles.all }),
  });
}

export function useDeleteArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: ResourceId) => browserApi.articles.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.articles.all }),
  });
}

/** Envoi d'une image depuis l'éditeur riche ; renvoie la clé R2 (chaîne). */
export function useUploadArticleImage() {
  return useMutation({
    mutationFn: (file: File) => browserApi.articles.uploadImage(file),
  });
}