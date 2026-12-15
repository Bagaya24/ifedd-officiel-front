import type { Metadata } from "next";
import { ArticlesListView } from "@/components/articles/articles-list-view";

import { parsePageParam } from "@/lib/pagination";
import { buildMetadata } from "@/lib/seo";
import { getArticlesPage } from "@/data/articles";

const PER_PAGE = 9;

interface ArticlesPageProps {
    readonly searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}

function readQuery(value: string | string[] | undefined): string {
    const raw = Array.isArray(value) ? value[0] : value;
    return (raw ?? "").trim().slice(0, 100);
}

export async function generateMetadata({ searchParams }: ArticlesPageProps): Promise<Metadata> {
    const { q, page } = await searchParams;
    const current = parsePageParam(page);
    return buildMetadata({
        title: current > 1 ? `Articles - page ${current}` : "Articles",
        description: "Actualités, actions de terrain et résultats de l’IFEDD.",
        path: current > 1 ? `/articles?page=${current}`: "/articles",
        // Les pages de résultats de recherche ne doivent pas être indexées.
        noIndex: readQuery(q) !== "",
    });
}

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const params = await searchParams;
  const query = readQuery(params.q);
  const page = await getArticlesPage({
    page: parsePageParam(params.page),
    perPage: PER_PAGE,
    q: query || undefined,
  });

  return <ArticlesListView query={query} page={page} />;
}