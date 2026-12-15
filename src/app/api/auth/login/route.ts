import { serverApi } from "@/api/server";
import { isApiError } from "@/lib/api/errors";
import { noStoreJson, problem } from "@/lib/api/route-helpers";
import { isSameOriginRequest } from "@/lib/api/security";
import { setAuthCookies } from "@/lib/auth/session";
import { loginSchema } from "@/schemas/forms";

/** Authentifie auprès du backend puis dépose le jeton dans un cookie httpOnly. */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return problem(403, "Requête refusée.");

  const input = loginSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return problem(400, "Identifiants invalides.");

  try {
    const { accessToken, username, refreshToken } = await serverApi.auth.login(input.data);
    await setAuthCookies(accessToken, username, refreshToken);
    return noStoreJson({ isAuthenticated: true, username });
  } catch (error) {
    // Toute erreur 4xx du backend = identifiants refusés (message unique, sans fuite d'information).
    if (isApiError(error) && error.status >= 400 && error.status < 500) {
      return problem(401, "Identifiants incorrects.");
    }
    console.error("[auth/login] backend indisponible ou réponse invalide", error);
    return problem(502, "Le service d'authentification est indisponible.");
  }
}
