import type { z } from "zod";
import { TIMEOUT_MS } from "@/lib/constants";
import { ApiError, apiErrorFromResponse, isApiError } from "./errors";
import type { RequestBody } from "./http";

export function buildUrl(
  base: string,
  path: string,
  query?: Record<string, string | number | undefined>,
): string {
  const cleanPath = path.replace(/^\/+/, "");
  const url = base ? `${base.replace(/\/+$/, "")}/${cleanPath}` : cleanPath;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}${url.includes("?") ? "&" : "?"}${search}` : url;
}

/** `Content-Type` laissé au runtime pour FormData / URLSearchParams (boundary, charset). */
export function serializeBody(body: RequestBody): { body?: BodyInit; contentType?: string } {
  if (body === undefined) return {};
  if (body instanceof FormData || body instanceof URLSearchParams) return { body };
  return { body: JSON.stringify(body), contentType: "application/json" };
}

export function defaultTimeout(body: RequestBody, explicit?: number): number {
  if (explicit !== undefined) return explicit;
  return body instanceof FormData ? TIMEOUT_MS.upload : TIMEOUT_MS.default;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

interface FetchJsonOptions<T> {
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  timeoutMs: number;
}

/**
 * `fetch` + délai maximal + erreurs normalisées (`ApiError`) + validation Zod.
 * Une annulation volontaire (`signal`) est relayée telle quelle, pour TanStack Query.
 */
export async function fetchJson<T>(
  url: string,
  init: RequestInit,
  { schema, signal, timeoutMs }: FetchJsonOptions<T>,
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();

  if (signal?.aborted) controller.abort();
  else signal?.addEventListener("abort", onAbort, { once: true });

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const body = await readBody(response);

    if (!response.ok) throw apiErrorFromResponse(response.status, body);

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError({
        status: 502,
        code: "INVALID_RESPONSE",
        details: parsed.error.issues,
      });
    }
    return parsed.data;
  } catch (error) {
    if (isApiError(error)) throw error;
    if (timedOut) throw new ApiError({ status: 504, code: "TIMEOUT", cause: error });
    if (signal?.aborted) throw error; // annulation demandée par l'appelant
    throw new ApiError({ status: 0, code: "NETWORK", cause: error });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

export interface PageData<T> {
  items: T[];
  total: number;
}

/**
 * Comme `fetchJson`, mais pour une réponse paginée : valide un tableau et lit le
 * total dans l'en-tête `X-Total-Count` posé par le backend.
 */
export async function fetchPage<T>(
  url: string,
  init: RequestInit,
  { schema, signal, timeoutMs }: FetchJsonOptions<T[]>,
): Promise<PageData<T>> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();

  if (signal?.aborted) controller.abort();
  else signal?.addEventListener("abort", onAbort, { once: true });

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const body = await readBody(response);
    if (!response.ok) throw apiErrorFromResponse(response.status, body);

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError({ status: 502, code: "INVALID_RESPONSE", details: parsed.error.issues });
    }
    const total = Number(response.headers.get("x-total-count") ?? parsed.data.length);
    return { items: parsed.data, total: Number.isFinite(total) ? total : parsed.data.length };
  } catch (error) {
    if (isApiError(error)) throw error;
    if (timedOut) throw new ApiError({ status: 504, code: "TIMEOUT", cause: error });
    if (signal?.aborted) throw error;
    throw new ApiError({ status: 0, code: "NETWORK", cause: error });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}
