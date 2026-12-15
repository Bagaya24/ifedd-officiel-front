import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { matchProxyRule } from "@/lib/api/proxy-rules";
import { problem } from "@/lib/api/route-helpers";
import { isSameOriginRequest } from "@/lib/api/security";
import { buildUrl } from "@/lib/api/shared";
import { AUTH_COOKIE, REFRESH_COOKIE, USERNAME_COOKIE } from "@/lib/auth/constants";
import { sessionMaxAge } from "@/lib/auth/jwt";
import { authCookieOptions, getAccessToken, getRefreshToken } from "@/lib/auth/session";
import { MAX_PROXY_BODY_BYTES, TIMEOUT_MS } from "@/lib/constants";
import { getServerEnv } from "@/lib/env.server";

/** Nouveau couple de jetons depuis un jeton de rafraîchissement, ou `null`. */
async function tryRefresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string } | null> {
  try {
    const res = await fetch(buildUrl(getServerEnv().apiUrl, "connexion/refresh"), {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `Bearer ${refreshToken}` },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS.default),
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    if (typeof json !== "object" || json === null) return null;
    const { access_token, refresh_token } = json as { access_token?: unknown; refresh_token?: unknown };
    if (typeof access_token !== "string" || typeof refresh_token !== "string") return null;
    return { accessToken: access_token, refreshToken: refresh_token };
  } catch {
    return null;
  }
}

async function handler(request: NextRequest): Promise<Response> {
  const { method } = request;
  if (method !== "GET" && !isSameOriginRequest(request)) return problem(403, "Requête refusée.");

  const target = request.nextUrl.searchParams.get("path");
  if (!target || target.length > 512 || /(^\/|\.\.|\\)/.test(target)) {
    return problem(400, "Chemin invalide.");
  }

  const queryIndex = target.indexOf("?");
  const pathname = queryIndex === -1 ? target : target.slice(0, queryIndex);
  const search = queryIndex === -1 ? "" : target.slice(queryIndex);

  const rule = matchProxyRule(method, pathname);
  if (!rule) return problem(404, "Route inconnue.");

  const headers = new Headers({ Accept: "application/json" });
  const clientIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const proxySecret = getServerEnv().frontendProxySecret;
  if (clientIp && proxySecret) {
    headers.set("x-frontend-client-ip", clientIp);
     headers.set("x-frontend-proxy-secret", proxySecret);
  }
  const userAgent = request.headers.get("user-agent");
  if (userAgent) headers.set("user-agent", userAgent);
  const turnstile = request.headers.get("x-turnstile-token");
  if (turnstile) headers.set("X-Turnstile-Token", turnstile);

  if (rule.auth) {
    const token = await getAccessToken(); // brut : un jeton expiré sera rafraîchi ci-dessous
    if (!token) return problem(401, "Authentification requise.");
    headers.set("Authorization", `Bearer ${token}`);
  }

  let body: ArrayBuffer | undefined;
  if (method !== "GET") {
    const declaredSize = Number(request.headers.get("content-length") ?? 0);
    if (declaredSize > MAX_PROXY_BODY_BYTES) return problem(413, "Fichier trop volumineux.");

    const raw = await request.arrayBuffer();
    if (raw.byteLength > MAX_PROXY_BODY_BYTES) return problem(413, "Fichier trop volumineux.");
    if (raw.byteLength > 0) {
      body = raw;
      const contentType = request.headers.get("content-type");
      if (contentType) headers.set("Content-Type", contentType);
    }
  }

  const doFetch = () =>
    fetch(`${buildUrl(getServerEnv().apiUrl, pathname)}${search}`, {
      method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS.upload),
    });

  let upstream: Response;
  try {
    upstream = await doFetch();
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    if (!timedOut) console.error("[api/backend] backend injoignable", error);
    return problem(timedOut ? 504 : 502, "Le serveur ne répond pas. Veuillez réessayer.");
  }

  // Renouvellement silencieux : accès expiré mais session encore valide.
  let newAccessToken: string | null = null;
  let newRefreshToken: string | null = null;
  if (rule.auth && upstream.status === 401) {
    const refreshToken = await getRefreshToken();
    if (refreshToken) {
      const refreshed = await tryRefresh(refreshToken);
      if (refreshed) {
        newAccessToken = refreshed.accessToken;
        newRefreshToken = refreshed.refreshToken;
        headers.set("Authorization", `Bearer ${refreshed.accessToken}`);
        try {
          upstream = await doFetch();
        } catch (error) {
          const timedOut = error instanceof DOMException && error.name === "TimeoutError";
          if (!timedOut) console.error("[api/backend] backend injoignable (retry)", error);
          return problem(timedOut ? 504 : 502, "Le serveur ne répond pas. Veuillez réessayer.");
        }
      }
    }
  }

  if (upstream.ok && rule.revalidate) revalidateTag(rule.revalidate, "max");

  const responseHeaders = new Headers({ "Cache-Control": "no-store" });
  const contentType = upstream.headers.get("content-type");
  if (contentType) responseHeaders.set("Content-Type", contentType);
  const totalCount = upstream.headers.get("x-total-count");
  if (totalCount) responseHeaders.set("X-Total-Count", totalCount);
  const response = new NextResponse(
    upstream.status === 204 ? null : await upstream.arrayBuffer(),
    { status: upstream.status, headers: responseHeaders },
  );

  // Session renouvelée : on dépose les nouveaux jetons dans les cookies.
  if (newAccessToken) {
    response.cookies.set(AUTH_COOKIE, newAccessToken, authCookieOptions(sessionMaxAge(newAccessToken)));
    if (newRefreshToken) {
      response.cookies.set(REFRESH_COOKIE, newRefreshToken, authCookieOptions(sessionMaxAge(newRefreshToken)));
    }
  }

  // Session définitivement invalide (accès ET rafraîchissement refusés) : on ferme la session.
  if (rule.auth && upstream.status === 401) {
    response.cookies.delete(AUTH_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    response.cookies.delete(USERNAME_COOKIE);
  }
  return response;
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };