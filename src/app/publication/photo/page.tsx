import type { Metadata } from "next";
import { PhotosAdmin } from "@/components/admin/photos-admin";

export const metadata: Metadata = { title: "Publier une photo", robots: { index: false, follow: false } };

export default function PublicationPhotoPage() {
    return <PhotosAdmin />;
}