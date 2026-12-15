import type { Metadata } from "next";
import { OffresAdmin } from "@/components/admin/offres-admin";

export const metadata: Metadata = { title: "Publier une offre", robots: { index: false, follow: false } };

export default function PublicationOffrePage() {
    return <OffresAdmin />;
}