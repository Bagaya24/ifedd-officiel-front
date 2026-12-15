import { cacheTags, endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { REVALIDATE } from "@/lib/constants";
import { toFormData } from "@/lib/form-data";
import {
  // articleListSchema,
  articleSchema,
  commentListSchema,
  commentSchema,
  likeStatusSchema,
  uploadedImageSchema,
} from "@/schemas/article";
import { voidSchema } from "@/schemas/common";
import type {
  Article,
  ArticleCreateInput,
  ArticleUpdateInput,
  CommentCreateInput,
  ResourceId,
} from "@/types";

interface ReadOptions {
  signal?: AbortSignal;
}

export function createArticlesApi(http: HttpClient) {
  const cache = { revalidate: REVALIDATE.content, tags: [cacheTags.articles] };

  // const list = ({ signal }: ReadOptions = {}) =>
  //   http.get(endpoints.articles.list, {
  //     schema: articleListSchema,
  //     next: cache,
  //     signal,
  //     query: { limit: 50 },
  //   });

  return {
    list: (
      { signal, limit = 50, offset = 0, q }:
        { signal?: AbortSignal; limit?: number; offset?: number; q?: string } = {},
    ) =>
      http.list<Article>(endpoints.articles.list, {
        itemSchema: articleSchema,
        next: cache,
        signal,
        query: { q, limit, offset },
      }),

    /** `GET /v1/articles/{id}` existe désormais : plus besoin de filtrer la liste. */
    getById: (id: ResourceId, { signal }: ReadOptions = {}) =>
      http.get(endpoints.articles.detail(id), { schema: articleSchema, next: cache, signal }),

    // L'auteur = utilisateur connecté, la date = maintenant : le front n'envoie plus ni l'un ni l'autre.
    create: (input: ArticleCreateInput) =>
      http.post(
        endpoints.articles.create,
        toFormData({ title: input.title, content: input.content, image: input.image }),
        { schema: articleSchema, auth: true },
      ),

    update: (id: ResourceId, input: ArticleUpdateInput) =>
      http.patch(
        endpoints.articles.update(id),
        { title: input.title, content: input.content },
        { schema: articleSchema, auth: true },
      ),

    remove: (id: ResourceId) =>
      http.delete(endpoints.articles.remove(id), { schema: voidSchema, auth: true }),

    /** Renvoie la clé R2 (chaîne), pas un objet. */
    uploadImage: (file: File) =>
      http.post(endpoints.articles.uploadImage, toFormData({ image: file }), {
        schema: uploadedImageSchema,
        auth: true,
      }),

    comments: (id: ResourceId, { signal }: ReadOptions = {}) =>
      http.get(endpoints.articles.comments(id), {
        schema: commentListSchema,
        signal,
        query: { limit: 50 },
      }),

    addComment: (id: ResourceId, input: CommentCreateInput) =>
      http.post(
        endpoints.articles.addComment(id),
        { pseudo: input.pseudo, content: input.content },
        { schema: commentSchema },
      ),

    likeStatus: (id: ResourceId, { signal }: ReadOptions = {}) =>
      http.get(endpoints.articles.likes(id), { schema: likeStatusSchema, signal }),

    like: (id: ResourceId) =>
      http.put(endpoints.articles.like(id), undefined, { schema: likeStatusSchema }),

    unlike: (id: ResourceId) =>
      http.delete(endpoints.articles.unlike(id), { schema: likeStatusSchema }),
  };
}

export type ArticlesApi = ReturnType<typeof createArticlesApi>;