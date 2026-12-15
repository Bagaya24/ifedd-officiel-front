import type { MetadataRoute } from "next";
import { getArticlesPage } from "@/data/articles";
import { getOffres } from "@/data/offres";
import { getProjects } from "@/data/projects";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 3600;

async function allArticles() {
    const perPage = 50;
    const first = await getArticlesPage({ page: 1, perPage });
    const items = [...first.items];
    for (let page = 2; page <= first.totalPages; page += 1) {
        const next = await getArticlesPage({ page, perPage });
        items.push(...next.items);
    }
    return items;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [articles, projects, offres] = await Promise.all([
        allArticles(),
        getProjects(),
        getOffres(),
    ]);

    const now = new Date();

    const staticPages: MetadataRoute.Sitemap = [
        { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
        { url: absoluteUrl("/articles"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: absoluteUrl("/projets"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
        { url: absoluteUrl("/offres"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
        { url: absoluteUrl("/galleries"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
        { url: absoluteUrl("/applications"), lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    ];

    const articlePages: MetadataRoute.Sitemap = articles.map((article) => ({
        url: absoluteUrl(`/article/${article.id}`),
        lastModified: article.createdAt ?? undefined,
        changeFrequency: "monthly",
        priority: 0.6,
    }));

    const projectPages: MetadataRoute.Sitemap = projects.map((project) => ({
        url: absoluteUrl(`/projet/${project.slug}`),
        lastModified: project.updatedAt ?? project.publishedAt ?? undefined,
        changeFrequency: "monthly",
        priority: 0.7,
    }));

    const offrePages: MetadataRoute.Sitemap = offres.map((offre) => ({
        url: absoluteUrl(`/offres/${offre.slug}`),
        lastModified: offre.publishedAt ?? undefined,
        changeFrequency: "weekly",
        priority: 0.6,
    }));

    return [...staticPages, ...articlePages, ...projectPages, ...offrePages];
}