import type { ResourceId } from "@/types";

export const routes = {
    home: "/",
    articles: "/articles",
    article: (id: ResourceId) => `/article/${encodeURIComponent(String(id))}`,
    galleries: "/galleries",
} as const;

export function articlesUrl({ q, page }: { readonly q?: string; readonly page?: number } = {}): string {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (page && page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `${routes.articles}?${query}` : routes.articles;
}