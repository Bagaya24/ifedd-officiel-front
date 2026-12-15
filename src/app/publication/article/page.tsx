import type { Metadata } from "next";
import { ArticleAdmin } from "@/components/admin/article-admin";

export const metadata: Metadata = {
    title: "Publier un article",
    robots: { index: false, follow: false },
};

export default function PublicationArticlePage() {
    return <ArticleAdmin />;
}