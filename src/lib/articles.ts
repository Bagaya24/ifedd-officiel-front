import type { Article } from "@/types";

function timestamp(article: Article): number {
    const time = article.createdAt ? Date.parse(article.createdAt) : Number.NaN;
    return Number.isNaN(time) ? 0 : time;
}

/** Du plus récent au plus ancien (date, puis identifiant numérique en cas d'égalité). */
export function sortNewestFirst(articles: readonly Article[]): Article[] {
    return [...articles].sort(
        (a, b) => timestamp(b) - timestamp(a) || (Number(b.id) || 0) - (Number(a.id) || 0),
    );
}