import type { Metadata } from "next";
import { PartenairesAdmin } from "@/components/admin/partenaires-admin";

export const metadata: Metadata = { title: "Publier un partenaire", robots: { index: false, follow: false } };

export default function PublicationPartenairePage() {
    return <PartenairesAdmin />;
}