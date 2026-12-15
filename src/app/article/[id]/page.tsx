import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/articles/article-view";
import { getArticleById, getLatestArticles } from "@/data/articles";
import { SITE_NAME } from "@/lib/constants";
import { fileUrl } from "@/lib/files";
import { toJsonLd } from "@/lib/json-ld";
import { routes } from "@/lib/route";
import { sanitizeRichText } from "@/lib/sanitize";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { excerpt } from "@/lib/text";

export const revalidate = 300;

interface ArticlePageProps {
    readonly params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
    const { id } = await params;
    const article = await getArticleById(id);
    if (!article) return { title: "Article introuvable", robots: { index: false } };

    return buildMetadata({
        title: article.title,
        description: excerpt(article.content, 160) || undefined,
        path: routes.article(article.id),
        image: fileUrl(article.image),
        type: "article",
        publishedTime: article.createdAt,
    });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
    const { id } = await params;
    const article = await getArticleById(id);
    if (!article) notFound();

    const latest = await getLatestArticles(4);
    const related = latest.filter((item) => String(item.id) !== String(article.id)).slice(0, 3);

    const url = absoluteUrl(routes.article(article.id));
    const image = fileUrl(article.image);

    const jsonLd = toJsonLd({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: excerpt(article.content, 160),
        url,
        mainEntityOfPage: url,
        ...(image ? { image: [image] } : {}),
        ...(article.createdAt ? { datePublished: article.createdAt } : {}),
        author: { "@type": "Organization", name: article.author ?? SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absoluteUrl("/images/Logo.png") } },
    });

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
            <ArticleView
                article={article}
                html={sanitizeRichText(article.content)}
                related={related}
                url={url}
            />
        </>
    );
}