import "server-only";
import { serverApi } from "@/api/server";
import { safely } from "@/lib/safe";
import type { Offre } from "@/types";

export async function getOffres(): Promise<Offre[]> {
    const { items } = await safely(
        () => serverApi.offres.list({ limit: 50 }),
        { items: [] as Offre[], total: 0 },
        "offres",
    );
    return items;
}
export async function getOffreBySlug(slug: string): Promise<Offre | null> {
    return await safely(() => serverApi.offres.getBySlug(slug), null, "offre");
}