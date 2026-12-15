import type { Metadata } from "next";
import { CandidaturesAdmin } from "@/components/admin/candidatures-admin";

export const metadata: Metadata = { title: "Candidatures", robots: { index: false, follow: false } };

export default function PublicationCandidaturesPage() {
    return <CandidaturesAdmin />;
}