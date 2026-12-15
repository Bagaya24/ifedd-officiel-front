import z from "zod";
import type { HttpClient, ListOptions, PageResult, RequestBody, RequestOptions } from "./http";
import { buildUrl, defaultTimeout, fetchJson, fetchPage, serializeBody } from "./shared";
import { TIMEOUT_MS } from "../constants";

/** Proxy same-origin : le jeton reste dans un cookie httpOnly, invisible du JavaScript. */
const PROXY_ENDPOINT = "/api/backend";

function send<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body: RequestBody,
  options: RequestOptions<T>,
): Promise<T> {
  const target = buildUrl("", path, options.query);
  const serialized = serializeBody(body);
  const headers = new Headers({ Accept: "application/json" });
  if (serialized.contentType) headers.set("Content-Type", serialized.contentType);
  for (const [key, value] of Object.entries(options.headers ?? {})) headers.set(key, value);
  
  return fetchJson(
    `${PROXY_ENDPOINT}?path=${encodeURIComponent(target)}`,
    {
      method,
      headers,
      body: serialized.body,
      credentials: "same-origin",
      cache: "no-store",
    },
    {
      schema: options.schema,
      signal: options.signal,
      timeoutMs: defaultTimeout(body, options.timeoutMs),
    },
  );
}

async function sendList<T>(path: string, options: ListOptions<T>): Promise<PageResult<T>> {
  const target = buildUrl("", path, options.query);
  return fetchPage(
    `${PROXY_ENDPOINT}?path=${encodeURIComponent(target)}`,
    { headers: new Headers({ Accept: "application/json" }), credentials: "same-origin", cache: "no-store" },
    { schema: z.array(options.itemSchema), signal: options.signal, timeoutMs: options.timeoutMs ?? TIMEOUT_MS.default },
  );
}

/** Client HTTP côté navigateur : passe par `/api/backend`. */
export const browserHttp: HttpClient = {
  get: (path, options) => send("GET", path, undefined, options),
  list: (path, options) => sendList(path, options),
  post: (path, body, options) => send("POST", path, body, options),
  put: (path, body, options) => send("PUT", path, body, options),
  patch: (path, body, options) => send("PATCH", path, body, options),
  delete: (path, options) => send("DELETE", path, undefined, options),
};
