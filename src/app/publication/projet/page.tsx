import type { Metadata } from "next";
import { ProjetsAdmin } from "@/components/admin/projets-admin";

export const metadata: Metadata = { title: "Publier un projet", robots: { index: false, follow: false } };

export default function PublicationProjetPage() {
    return <ProjetsAdmin />;
}