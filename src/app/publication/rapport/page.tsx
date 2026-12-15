import type { Metadata } from "next";
import { RapportsAdmin } from "@/components/admin/rapports-admin";

export const metadata: Metadata = { title: "Publier un rapport", robots: { index: false, follow: false } };

export default function PublicationRapportPage() {
    return <RapportsAdmin />;
}