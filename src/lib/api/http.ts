import type { z } from "zod";

/** Corps de requête accepté : JSON (objet), multipart, formulaire encodé. */
export type RequestBody = FormData | URLSearchParams | object | undefined;

export interface RequestOptions<T> {
  /** Schéma Zod : la réponse est validée ET transformée (snake_case → camelCase). */
  schema: z.ZodType<T>;
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
  timeoutMs?: number;
  /** Cache de données Next.js. Ignoré dans le navigateur. */
  next?: { revalidate?: number | false; tags?: string[] };
  /**
   * Requête authentifiée. Côté serveur : le jeton est lu dans le cookie httpOnly.
   * Côté navigateur : le proxy `/api/backend` s'en charge (option sans effet).
   */
  auth?: boolean;
  /** En-têtes supplémentaires (ex: 'X-Turnstille-Token'). */
  headers?: Record<string, string>;
}

export interface PageResult<T> {
  items: T[];
  total: number;
}

export interface ListOptions<T> {
  /** Schéma d'UN élément (le tableau est construit et validé par `fetchPage`). */
  itemSchema: z.ZodType<T>;
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
  timeoutMs?: number;
  next?: { revalidate?: number | false; tags?: string[] };
  auth?: boolean;
}
/**
 * Contrat commun du client HTTP. Deux implémentations :
 * - `serverHttp`  (Server Components, Route Handlers) → appelle directement le backend ;
 * - `browserHttp` (hooks côté client) → passe par le proxy same-origin `/api/backend`.
 * Les modules de `src/api/*` ne dépendent que de cette interface.
 */
export interface HttpClient {
  get<T>(path: string, options: RequestOptions<T>): Promise<T>;
  list<T>(path: string, options: ListOptions<T>): Promise<PageResult<T>>;
  post<T>(path: string, body: RequestBody, options: RequestOptions<T>): Promise<T>;
  put<T>(path: string, body: RequestBody, options: RequestOptions<T>): Promise<T>;
  patch<T>(path: string, body: RequestBody, options: RequestOptions<T>): Promise<T>;
  delete<T>(path: string, options: RequestOptions<T>): Promise<T>;
}
