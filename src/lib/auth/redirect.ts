import { ADMIN_PATH_PREFIX } from "./constants";

/**
 * Valide la destination `?next=` après connexion : uniquement un chemin interne.
 * Empêche les redirections ouvertes (`//evil.com`, `https://evil.com`, `/\evil.com`).
 */
export function safeRedirectPath(
  next: string | null | undefined,
  fallback: string = `${ADMIN_PATH_PREFIX}/article`,
): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return fallback;
  }
  return next;
}
