import "server-only";
import { cookies } from "next/headers";
import type { Session } from "@/types";
import { AUTH_COOKIE, REFRESH_COOKIE, USERNAME_COOKIE } from "./constants";
import { isTokenExpired, sessionMaxAge } from "./jwt";

/** Jeton d'accès brut (même expiré) : le backend est l'autorité, le proxy peut le rafraîchir. */
export async function getAccessToken(): Promise<string | null> {
    const store = await cookies();
    return store.get(AUTH_COOKIE)?.value ?? null;
}

/** Jeton d'accès valide (non expiré), pour les appels serveur directs. */
export async function getAuthToken(): Promise<string | null> {
    const token = await getAccessToken();
    if (!token || isTokenExpired(token)) return null;
    return token;
}

/** Jeton de rafraîchissement valide, ou `null`. */
export async function getRefreshToken(): Promise<string | null> {
    const store = await cookies();
    const token = store.get(REFRESH_COOKIE)?.value;
    if (!token || isTokenExpired(token)) return null;
    return token;
}

export async function getSession(): Promise<Session> {
    const store = await cookies();
    const token = store.get(AUTH_COOKIE)?.value;
    if (token && !isTokenExpired(token)) {
        return { isAuthenticated: true, username: store.get(USERNAME_COOKIE)?.value ?? null };
    }
    const refresh = store.get(REFRESH_COOKIE)?.value;
    if (refresh && !isTokenExpired(refresh)) {
        return { isAuthenticated: true, username: store.get(USERNAME_COOKIE)?.value ?? null };
    }
    return { isAuthenticated: false, username: null };
}

export function authCookieOptions(maxAge: number) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        path: "/",
        maxAge,
    };
}

export async function setAuthCookies(accessToken: string, refreshToken: string, username: string): Promise<void> {
    const store = await cookies();
    const refreshMaxAge = sessionMaxAge(refreshToken);
    store.set(AUTH_COOKIE, accessToken, authCookieOptions(sessionMaxAge(accessToken)));
    store.set(REFRESH_COOKIE, refreshToken, authCookieOptions(refreshMaxAge));
    store.set(USERNAME_COOKIE, username, authCookieOptions(refreshMaxAge));
}

export async function clearAuthCookies(): Promise<void> {
    const store = await cookies();
    store.delete(AUTH_COOKIE);
    store.delete(REFRESH_COOKIE);
    store.delete(USERNAME_COOKIE);
}