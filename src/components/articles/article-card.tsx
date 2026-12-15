import Link from "next/link";
import { CoverImage } from "@/components/ui/cover-image";
import { ArticleMeta } from "@/components/home/articles-section";
import { fileUrl } from "@/lib/files";
import { routes } from "@/lib/route";
import { excerpt } from "@/lib/text";
import type { Article } from "@/types";

/** Carte minimaliste : photo, date, titre à soulignement animé, extrait. */
export function ArticleCard({ article }: { readonly article: Article }) {
    const summary = excerpt(article.content, 130);
    return (
        <Link href={routes.article(article.id)} className="group flex h-full flex-col">
            <span className="relative block aspect-4/3 overflow-hidden rounded-3xl bg-slate-100">
                <CoverImage
                    src={fileUrl(article.image)}
                    alt=""
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
                    className="transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                />
            </span>
            <ArticleMeta article={article} className="mt-5 text-slate-500" />
            <h3 className="mt-3 text-balance text-xl font-semibold leading-snug text-navy-950">
                <span className="link-underline">{article.title}</span>
            </h3>
            {summary && <p className="mt-3 line-clamp-2 text-slate-600">{summary}</p>}
        </Link>
    );
}