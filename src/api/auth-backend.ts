import { endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { backendTokenSchema } from "@/schemas/auth";
import type { LoginInput } from "@/types";

/** Authentification auprès du backend (serveur uniquement : OAuth2 « password », formulaire encodé). */
export function createAuthBackendApi(http: HttpClient) {
  return {
    login: ({ username, password }: LoginInput) =>
      http.post(endpoints.auth.token, new URLSearchParams({ username, password }), {
        schema: backendTokenSchema,
      }),
  };
}
