/** Cookies de session (httpOnly : invisibles du JavaScript du navigateur). */
export const AUTH_COOKIE = "ifedd_token";
export const USERNAME_COOKIE = "ifedd_user";
export const REFRESH_COOKIE = "ifedd_refresh";

/** Durée de vie par défaut quand le jeton n'indique pas d'expiration (8 h). */
export const DEFAULT_SESSION_SECONDS = 8 * 60 * 60;
/** Plafond de durée de vie du cookie (7 jours). */
export const MAX_SESSION_SECONDS = 7 * 24 * 60 * 60;

export const LOGIN_PATH = "/login";
export const ADMIN_PATH_PREFIX = "/publication";
