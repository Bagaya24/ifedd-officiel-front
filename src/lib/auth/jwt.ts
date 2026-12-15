import { DEFAULT_SESSION_SECONDS, MAX_SESSION_SECONDS } from "./constants";

export interface JwtPayload {
  exp?: number;
  sub?: string;
  [claim: string]: unknown;
}

/**
 * Décode (sans vérifier la signature) la charge utile d'un JWT.
 * ⚠️ À usage d'affichage et de confort uniquement : la vérification réelle du jeton
 * est faite par le backend à chaque requête protégée.
 */
export function decodeJwtPayload(token: string): JwtPayload | null {
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return typeof data === "object" && data !== null && !Array.isArray(data)
      ? (data as JwtPayload)
      : null;
  } catch {
    return null;
  }
}

/** Faux uniquement si le jeton annonce une expiration déjà passée. */
export function isTokenExpired(token: string, skewSeconds = 30, nowMs: number = Date.now()): boolean {
  const exp = decodeJwtPayload(token)?.exp;
  if (typeof exp !== "number") return false;
  return exp * 1000 <= nowMs + skewSeconds * 1000;
}

/** Durée de vie du cookie, alignée sur l'expiration du jeton quand elle est connue. */
export function sessionMaxAge(token: string, nowMs: number = Date.now()): number {
  const exp = decodeJwtPayload(token)?.exp;
  if (typeof exp !== "number") return DEFAULT_SESSION_SECONDS;
  const remaining = Math.floor(exp - nowMs / 1000);
  return Math.min(Math.max(remaining, 60), MAX_SESSION_SECONDS);
}
