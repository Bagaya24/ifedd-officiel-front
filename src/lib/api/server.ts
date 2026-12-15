import "server-only";
import { z } from "zod";
import { getAuthToken } from "@/lib/auth/session";
import { getServerEnv } from "@/lib/env.server";
import { TIMEOUT_MS } from "../constants";
import { ApiError } from "./errors";
import type { HttpClient, ListOptions, PageResult, RequestBody, RequestOptions } from "./http";
import { buildUrl, defaultTimeout, fetchJson, fetchPage, serializeBody } from "./shared";

async function send<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body: RequestBody,
  options: RequestOptions<T>,
): Promise<T> {
  const { apiUrl } = getServerEnv();
  const headers = new Headers({ Accept: "application/json" });

  if (options.auth) {
    const token = await getAuthToken();
    if (!token) throw new ApiError({ status: 401, code: "UNAUTHORIZED" });
    headers.set("Authorization", `Bearer ${token}`);
  }

  const serialized = serializeBody(body);
  if (serialized.contentType) headers.set("Content-Type", serialized.contentType);

  // Mise en cache uniquement pour les lectures qui la demandent explicitement.
  const cacheInit: RequestInit =
    method === "GET" && options.next ? { next: options.next } : { cache: "no-store" };

  return fetchJson(
    buildUrl(apiUrl, path, options.query),
    { method, headers, body: serialized.body, ...cacheInit },
    {
      schema: options.schema,
      signal: options.signal,
      timeoutMs: defaultTimeout(body, options.timeoutMs),
    },
  );
}

async function sendList<T>(path: string, options: ListOptions<T>): Promise<PageResult<T>> {
  const { apiUrl } = getServerEnv();
  const headers = new Headers({ Accept: "application/json" });

  if (options.auth) {
    const token = await getAuthToken();
    if (!token) throw new ApiError({ status: 401, code: "UNAUTHORIZED" });
    headers.set("Authorization", `Bearer ${token}`);
  }

  const cacheInit: RequestInit = options.next ? { next: options.next } : { cache: "no-store" };

  return fetchPage(buildUrl(apiUrl, path, options.query), { headers, ...cacheInit }, {
    schema: z.array(options.itemSchema),
    signal: options.signal,
    timeoutMs: options.timeoutMs ?? TIMEOUT_MS.default,
  });
}

/** Client HTTP côté serveur : appelle directement le backend (`API_URL`). */
export const serverHttp: HttpClient = {
  get: (path, options) => send("GET", path, undefined, options),
  list: (path, options) => sendList(path, options),
  post: (path, body, options) => send("POST", path, body, options),
  put: (path, body, options) => send("PUT", path, body, options),
  patch: (path, body, options) => send("PATCH", path, body, options),
  delete: (path, options) => send("DELETE", path, undefined, options),
};
