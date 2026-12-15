import { MagnifyingGlassIcon, NewspaperIcon } from "@phosphor-icons/react/dist/ssr";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { FeaturedArticle } from "@/components/home/articles-section";
import { articlesUrl } from "@/lib/route";
import type { Article, Page } from "@/types";
import { ArticleCard } from "./article-card";
import { SearchForm } from "./search-form";

interface ArticlesListViewProps {
    /** Recherche en cours (vide = aucune). */
    readonly query: string;
    readonly page: Page<Article>;

}

function countLabel(count: number, query: string): string {
    if (query) return `${count} ${count > 1 ? "résultats" : "résultat"} pour « ${query} »`;
    return `${count} ${count > 1 ? "articles" : "article"}`;
}

export function ArticlesListView({ query, page }: ArticlesListViewProps) {
    // Page 1 sans recherche : le dernier article ouvre la liste en grand format.
    const showFeatured = page.page === 1 && !query && page.items.length > 0;
    const featured = showFeatured ? page.items[0] : undefined;
    const cards = showFeatured ? page.items.slice(1) : page.items;
    const emptyState = page.totalItems === 0 && !query ? (
        <EmptyState
            icon={<NewspaperIcon size={30} weight="duotone" aria-hidden="true" />}
            title="Aucun article pour l’instant"
            description="Les premiers articles seront publiés ici très bientôt."
        />
    ) : (
        <EmptyState
            icon={<MagnifyingGlassIcon size={30} weight="duotone" aria-hidden="true" />}
            title="Aucun résultat"
            description={`Aucun article ne correspond à « ${query} ». Essayez d’autres mots.`}
            action={{ label: "Voir tous les articles", href: articlesUrl() }}
        />
    );

    return (
        <>
            <PageHeader
                title="Articles"
                description="Actualités, actions de terrain et résultats de l’IFEDD."
            >
                <SearchForm defaultValue={query} />
                {page.totalItems > 0 && (
                    <output className="mt-4 text-sm text-slate-600">
                        {countLabel(page.totalItems, query)}
                    </output>
                )}
            </PageHeader>

            <section className="px-5 pb-24 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-6xl">
                    {page.totalItems === 0 ? (
                        emptyState
                    ) : (
                        <>
                            {featured && <FeaturedArticle article={featured} />}
                            {cards.length > 0 && (
                                <ul className={`grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 ${featured ? "mt-14" : ""}`}>
                                    {cards.map((article) => (
                                        <li key={article.id}>
                                            <ArticleCard article={article} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <Pagination
                                page={page.page}
                                totalPages={page.totalPages}
                                hrefFor={(target) => articlesUrl({ q: query, page: target })}
                            />
                        </>
                    )}
                </div>
            </section>
        </>
    );
}