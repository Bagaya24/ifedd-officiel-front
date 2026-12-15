const DEFAULT_LOCALE = "fr-FR";
/**
 * Fuseau fixe : serveur et navigateur affichent la même date, ce qui évite les
 * erreurs d'hydratation. (Goma / Kolwezi : UTC+2.)
 */
const DEFAULT_TIME_ZONE = "Africa/Lubumbashi";

export function formatDate(
  value: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    timeZone: DEFAULT_TIME_ZONE,
    ...options,
  }).format(date);
}

/** Date du jour au format AAAA-MM-JJ (fuseau de l'organisation). */
export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: DEFAULT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
