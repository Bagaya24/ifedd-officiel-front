import { noStoreJson, problem } from "@/lib/api/route-helpers";
import { isSameOriginRequest } from "@/lib/api/security";
import { clearAuthCookies } from "@/lib/auth/session";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return problem(403, "Requête refusée.");
  await clearAuthCookies();
  return noStoreJson({ isAuthenticated: false, username: null });
}
