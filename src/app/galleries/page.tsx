import { ImagesIcon } from "@phosphor-icons/react/dist/ssr";
import { GalleryGrid, type GalleryPhoto } from "@/components/galleries/gallery-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getPhotos } from "@/data/gallery";
import { fileUrl } from "@/lib/files";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
    title: "Galeries",
    description: "Les moments forts des actions de l’IFEDD en images.",
    path: "/galleries",
});

/**
 * Rendue à chaque requête (les données, elles, sont mises en cache 5 minutes) : une API
 * indisponible ne fait donc pas échouer le build et son erreur n'est pas figée en cache.
 */
export const dynamic = "force-dynamic";

export default async function GalleriesPage() {
    const photos = await getPhotos();
    const items: GalleryPhoto[] = photos.flatMap((photo) => {
        const src = fileUrl(photo.fileName);
        return src ? [{ id: photo.id, src, legend: photo.legend }] : [];
    });

    return (
        <>
            <PageHeader title="Galeries" description="Les moments forts de nos actions en images.">
                {items.length > 0 && (
                    <p className="text-sm text-slate-600">
                        {items.length} {items.length > 1 ? "photos" : "photo"}
                    </p>
                )}
            </PageHeader>

            <section className="px-5 pb-24 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-6xl">
                    {items.length > 0 ? (
                        <GalleryGrid photos={items} />
                    ) : (
                        <EmptyState
                            icon={<ImagesIcon size={30} weight="duotone" aria-hidden="true" />}
                            title="Aucune photo pour l’instant"
                            description="Les photos de nos actions seront publiées ici très bientôt."
                        />
                    )}
                </div>
            </section>
        </>
    );
}