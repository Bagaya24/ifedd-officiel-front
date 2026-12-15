import { z } from "zod";
import { idSchema, nullableString } from "./common";

/** Article (`/v1/articles` et `/v1/articles/{id}`). */
export const articleSchema = z
  .object({
    id: idSchema,
    title: z.string(),
    content: z.string().nullish().transform((v) => v ?? ""),
    image: nullableString,
    author: nullableString,
    created_at: nullableString,
  })
  .transform(({ created_at, ...rest }) => ({ ...rest, createdAt: created_at }));

export const articleListSchema = z.array(articleSchema);

/** Commentaire (`/v1/articles/{id}/comments`) : pas de `id` côté backend. */
export const commentSchema = z
  .object({
    id: idSchema.nullish().transform((v) => v ?? null),
    pseudo: nullableString,
    content: nullableString,
    created_at: nullableString,
  })
  .transform(({ content, created_at, ...rest }) => ({
    ...rest,
    content: content ?? "",
    createdAt: created_at,
  }));

export const commentListSchema = z.array(commentSchema);

/** `GET /v1/articles/{id}/likes` → `{ count, liked }` (l'état du visiteur vient du serveur). */
export const likeStatusSchema = z.object({
  count: z.number(),
  liked: z.boolean(),
});

/** `POST /v1/articles/upload-image` renvoie la clé R2 (une chaîne). */
export const uploadedImageSchema = z.string();