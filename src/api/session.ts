import { ApiError, isApiError } from "@/lib/api/errors";
import { fetchJson } from "@/lib/api/shared";
import { TIMEOUT_MS } from "@/lib/constants";
import { sessionSchema } from "@/schemas/auth";
import type { LoginInput } from "@/types";

const JSON_HEADERS = { Accept: "application/json", "Content-Type": "application/json" };

const base = (signal?: AbortSignal) => ({
  schema: sessionSchema,
  signal,
  timeoutMs: TIMEOUT_MS.default,
});

/** Session administrateur côté navigateur (routes `/api/auth/*`, cookie httpOnly). */
export const sessionApi = {
  get: (signal?: AbortSignal) =>
    fetchJson(
      "/api/auth/session",
      { method: "GET", headers: { Accept: "application/json" }, cache: "no-store" },
      base(signal),
    ),

  async login(input: LoginInput) {
    try {
      return await fetchJson(
        "/api/auth/login",
        { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(input), cache: "no-store" },
        base(),
      );
    } catch (error) {
      // Message volontairement unique : on ne révèle pas si l'identifiant existe.
      if (isApiError(error) && error.status === 401) {
        throw new ApiError({ status: 401, code: "UNAUTHORIZED", message: "Identifiants incorrects." });
      }
      throw error;
    }
  },

  logout: () =>
    fetchJson(
      "/api/auth/logout",
      { method: "POST", headers: JSON_HEADERS, cache: "no-store" },
      base(),
    ),
};
