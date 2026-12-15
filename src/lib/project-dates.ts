import { formatDate, todayISO } from "./format";

export interface ProjectTimeline {
    status: "upcoming" | "ongoing" | "finished";
    /** Avancement en %, calculé sur les dates (0 avant le début, 100 après la fin). */
    progress: number;
    /** Ex. « 18 mois », « 1 an et 2 mois », « 20 jours ». */
    durationLabel: string;
    /** Ex. « mars 2026 – sept. 2027 ». */
    periodLabel: string;
    /** Ex. « Il reste 4 mois » (projets en cours uniquement). */
    remainingLabel: string | null;
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})/;
const DAYS_PER_MONTH = 30.4375;

/** « AAAA-MM-JJ » (ou ISO complet) → numéro de jour, sans effet de fuseau horaire. */
function toDayNumber(value: string | null): number | null {
    if (!value) return null;
    const match = DATE_ONLY.exec(value);
    if (!match) return null;
    const [, year = "", month = "", day = ""] = match;
    const ms = Date.UTC(Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(ms) ? null : Math.round(ms / 86_400_000);
}

/** Durée lisible : jours sous 4 semaines, puis mois, puis années. */
export function formatSpan(days: number): string {
    if (days < 28) return `${days} ${days > 1 ? "jours" : "jour"}`;
    const months = Math.max(1, Math.round(days / DAYS_PER_MONTH));
    if (months < 12) return `${months} mois`;
    const years = Math.floor(months / 12);
    const rest = months % 12;
    const yearsLabel = `${years} ${years > 1 ? "ans" : "an"}`;
    return rest ? `${yearsLabel} et ${rest} mois` : yearsLabel;
}

/**
 * Calendrier d'un projet à partir de ses dates de début et de fin (jours inclus).
 * Renvoie `null` si les dates sont invalides ou inversées.
 */
export function getProjectTimeline(
    startDate: string | null,
    endDate: string | null,
    today: string = todayISO(),
): ProjectTimeline | null {
    const start = toDayNumber(startDate);
    const end = toDayNumber(endDate);
    const now = toDayNumber(today);
    if (start === null || end === null || now === null || end < start) return null;

    const totalDays = end - start + 1;
    const status = now < start ? "upcoming" : now > end ? "finished" : "ongoing";
    const elapsed = Math.min(totalDays, Math.max(0, now - start + 1));
    const remainingDays = Math.max(0, end - now);

    const month = { month: "short", year: "numeric" } as const;
    const from = formatDate(startDate, month);
    const to = formatDate(endDate, month);

    return {
        status,
        progress: status === "upcoming" ? 0 : Math.round((elapsed / totalDays) * 100),
        durationLabel: formatSpan(totalDays),
        periodLabel: from === to ? from : `${from} – ${to}`,
        remainingLabel:
            status !== "ongoing"
                ? null
                : remainingDays === 0
                    ? "Se termine aujourd’hui"
                    : `Il reste ${formatSpan(remainingDays)}`,
    };
}