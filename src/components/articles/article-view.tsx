import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { CoverImage } from "@/components/ui/cover-image";
import { Reveal } from "@/components/home/reveal";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { estimateReadingMinutes } from "@/lib/reading-time";
import { routes } from "@/lib/route";
import type { Article } from "@/types";
import { ArticleCard } from "./article-card";
import { Comments } from "./comments";
import { LikeButton } from "./like-button";
import { ReadingProgress } from "./reading-progress";
import { ShareBar } from "./share-bar";

interface ArticleViewProps {
    readonly article: Article;
    /** Contenu déjà nettoyé côté serveur (`sanitizeRichText`). */
    readonly html: string;
    readonly related: readonly Article[];
    /** URL absolue de l'article, pour le partage. */
    readonly url: string;
}

export function ArticleView({ article, html, related, url }: ArticleViewProps) {
    const image = fileUrl(article.image);
    const date = formatDate(article.createdAt);

    return (
        <article>
            <ReadingProgress targetId="article-content" />

            <header className="px-5 pb-10 pt-12 sm:px-8 md:pb-14 md:pt-20 lg:px-12">
                <div className="mx-auto max-w-4xl">
                    <Link
                        href={routes.articles}
                        className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-slate-600 transition-colors hover:text-navy-950 motion-reduce:transition-none"
                    >
                        <ArrowLeftIcon size={16} aria-hidden="true" />
                        Tous les articles
                    </Link>
                    <h1 className="mt-8 text-balance text-[clamp(2rem,5.2vw,4.25rem)] font-semibold leading-[1.05] tracking-tight text-navy-950">
                        {article.title}
                    </h1>
                    <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                        {article.author && (
                            <span>
                                Par <span className="font-semibold text-navy-950">{article.author}</span>
                            </span>
                        )}
                        {date && <time dateTime={article.createdAt ?? undefined}>{date}</time>}
                        <span>{estimateReadingMinutes(article.content)} min de lecture</span>
                    </p>
                </div>
            </header>

            {image && (
                <div className="px-5 sm:px-8 lg:px-12">
                    <Reveal
                        variant="image"
                        className="mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] md:rounded-[2.5rem]"
                    >
                        <div className="relative aspect-4/3 bg-slate-100 sm:aspect-video lg:aspect-2/1">
                            <CoverImage
                                src={image}
                                alt={`Illustration de l’article : ${article.title}`}
                                sizes="(min-width: 1152px) 1152px, 100vw"
                            />
                        </div>
                    </Reveal>
                </div>
            )}

            <div className="px-5 pb-24 pt-12 sm:px-8 md:pt-16 lg:px-12">
                <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12">
                    {/* Actions collées (grands écrans) */}
                    <aside aria-label="Actions" className="hidden lg:order-first lg:col-span-2 lg:block">
                        <div className="sticky top-28 flex flex-col items-start gap-8">
                            <LikeButton articleId={article.id} />
                            <ShareBar url={url} title={article.title} />
                        </div>
                    </aside>

                    <div className="lg:col-span-8">
                        <div id="article-content" className="prose-ifedd mx-auto max-w-176" dangerouslySetInnerHTML={{ __html: html }} />

                        {/* Actions (mobile et tablette) */}
                        <div className="mx-auto mt-14 flex max-w-176 flex-col gap-6 rounded-3xl border border-slate-200 p-5 sm:flex-row sm:items-start sm:justify-between lg:hidden">
                            <LikeButton articleId={article.id} />
                            <ShareBar url={url} title={article.title} />
                        </div>

                        <Comments articleId={article.id} />
                    </div>
                </div>
            </div>

            {related.length > 0 && (
                <section aria-labelledby="related-title" className="border-t border-slate-200 bg-brand-50/50 px-5 py-20 sm:px-8 lg:px-12">
                    <div className="mx-auto max-w-6xl">
                        <h2 id="related-title" className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">
                            À lire aussi
                        </h2>
                        <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <li key={item.id}>
                                    <ArticleCard article={item} />
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </article>
    );
}