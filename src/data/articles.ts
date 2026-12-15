import "server-only";
import { serverApi } from "@/api/server";
import { safely } from "@/lib/safe";
import type { Article, Page } from "@/types";

const EMPTY: { items: Article[]; total: number } = { items: [], total: 0 };

/** Les `count` articles les plus récents (le backend trie déjà). */
export async function getLatestArticles(count = 5): Promise<Article[]> {
    const { items } = await safely(() => serverApi.articles.list({ limit: count }), EMPTY, "articles");
    return items;
}

/** Page d'articles, paginée côté serveur (`limit`/`offset` + `X-Total-Count`). */
export async function getArticlesPage({
    page,
    perPage,
    q,
}: {
    page: number;
    perPage: number;
    q?: string;
}): Promise<Page<Article>> {
    const { items, total } = await safely(
        () => serverApi.articles.list({ limit: perPage, offset: (page - 1) * perPage, q }),
        EMPTY,
        "articles",
    );
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const current = Math.min(Math.max(1, page), totalPages);
    return {
        items,
        page: current,
        perPage,
        totalItems: total,
        totalPages,
        hasPrevious: current > 1,
        hasNext: current < totalPages,
    };
}

/** Un article par id, sans charger toute la liste. */
export async function getArticleById(id: string): Promise<Article | null> {
    return await safely(() => serverApi.articles.getById(id), null, "article");
}