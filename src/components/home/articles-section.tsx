import Link from "next/link";
import { WIDE_CONTAINER } from "@/lib/layout"; 
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { CoverImage } from "@/components/ui/cover-image";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { estimateReadingMinutes } from "@/lib/reading-time";
import { excerpt } from "@/lib/text";
import type { Article } from "@/types";
import { Reveal } from "./reveal";

export function ArticleMeta({ article, className }: { readonly article: Article; readonly className?: string }) {
    const date = formatDate(article.createdAt);
    return (
        <span className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm ${className ?? ""}`}>
            {date && (
                <time dateTime={article.createdAt ?? undefined} className="whitespace-nowrap">
                    {date}
                </time>
            )}
            {date && <span aria-hidden="true" className="h-3 w-px bg-current opacity-30" />}
            <span className="whitespace-nowrap">
                {estimateReadingMinutes(article.content)} min<span className="max-sm:sr-only"> de lecture</span>
            </span>
        </span>
    );
}

/** Le dernier article : grande photo plein cadre, titre en grand. */
export function FeaturedArticle({ article }: { readonly article: Article }) {
    const summary = excerpt(article.content, 160);
    return (
        <Link
            href={`/article/${article.id}`}
            className="group relative isolate flex min-h-104 flex-col justify-end overflow-hidden rounded-4xl bg-navy-950 p-6 text-white sm:min-h-128 sm:p-10 md:rounded-[2.5rem] lg:h-full lg:min-h-144"
        >
            <CoverImage
                src={fileUrl(article.image)}
                alt=""
                sizes="(min-width: 1024px) 700px, 100vw"
                className="transition-transform duration-1400 ease-out group-hover:scale-105 motion-reduce:transition-none"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-navy-950/95 via-navy-950/60 to-navy-950/10"
            />

            <div className="relative">
                <span className="inline-flex rounded-full bg-sun px-3 py-1 text-xs font-semibold text-navy-950">
                    Dernier article
                </span>
                <h3 className="mt-4 max-w-2xl text-balance text-[clamp(1.75rem,3.4vw,3rem)] font-semibold leading-[1.1] tracking-tight [text-shadow:0_2px_24px_rgb(2_29_58/0.55)]">
                    {article.title}
                </h3>
                {summary && <p className="mt-4 line-clamp-2 max-w-xl text-white/80">{summary}</p>}
                <div className="mt-6 flex items-center justify-between gap-4">
                    <ArticleMeta article={article} className="text-white/75" />
                    <span
                        aria-hidden="true"
                        className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-white/30 transition-colors duration-300 group-hover:border-sun group-hover:bg-sun group-hover:text-navy-950 motion-reduce:transition-none"
                    >
                        <ArrowUpRightIcon size={22} />
                    </span>
                </div>
            </div>
        </Link>
    );
}

/** Articles suivants : lignes minimalistes (vignette, date, titre à soulignement animé). */
function ArticleRow({ article }: { readonly article: Article }) {
    return (
        <Link
            href={`/article/${article.id}`}
            className="group grid grid-cols-[6.5rem_1fr] items-center gap-5 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6"
        >
            <span className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-slate-100">
                <CoverImage
                    src={fileUrl(article.image)}
                    alt=""
                    sizes="144px"
                    className="transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none"
                />
            </span>
            <span className="block">
                <ArticleMeta article={article} className="text-slate-500" />
                <h3 className="mt-2 text-lg font-semibold leading-snug text-navy-950 sm:text-xl">
                    <span className="link-underline">{article.title}</span>
                </h3>
            </span>
        </Link>
    );
}

/** Articles et réalisations. Masquée s'il n'y a aucun article. */
export function ArticlesSection({ articles }: { readonly articles: readonly Article[] }) {
    const [featured, ...others] = articles;
    if (!featured) return null;

    return (
        <section
            id="articles"
            aria-labelledby="articles-title"
            className="scroll-mt-28 px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
        >
            <div className={WIDE_CONTAINER}>
                <Reveal className="flex flex-wrap items-end justify-between gap-6">
                    <div className="max-w-2xl">
                        <h2
                            id="articles-title"
                            className="text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-tight text-navy-950"
                        >
                            Articles et réalisations
                        </h2>
                        <p className="mt-4 text-lg text-slate-600">
                            Nos dernières actualités et les résultats de nos actions.
                        </p>
                    </div>
                    <Link
                        href="/articles"
                        className="inline-flex h-12 items-center rounded-full border border-navy-900/20 px-6 text-base font-semibold text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none"
                    >
                        Voir tous les articles
                    </Link>
                </Reveal>

                <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-10">
                    <Reveal className={others.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}>
                        <FeaturedArticle article={featured} />
                    </Reveal>

                    {others.length > 0 && (
                        <ul className="flex flex-col divide-y divide-slate-200 lg:col-span-5 lg:justify-between">
                            {others.map((article, index) => (
                                <li key={article.id} className="first:pt-0 last:pb-0">
                                    <Reveal delay={(index + 1) * 90}>
                                        <ArticleRow article={article} />
                                    </Reveal>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}