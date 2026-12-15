import { htmlToPlainText } from "./text";

/** Temps de lecture estimé, en minutes (au moins 1). */
export function estimateReadingMinutes(
    html: string | null | undefined,
    wordsPerMinute = 200,
): number {
    const words = htmlToPlainText(html).split(" ").filter(Boolean).length;
    return Math.max(1, Math.round(words / wordsPerMinute));
}