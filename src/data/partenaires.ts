import "server-only";
import { serverApi } from "@/api/server";
import { safely } from "@/lib/safe";
import type { Partenaire } from "@/types";

export async function getPartenaires(): Promise<Partenaire[]> {
    const { items } = await safely(
        () => serverApi.partenaires.list({ limit: 100 }),
        { items: [] as Partenaire[], total: 0 },
        "partenaires",
    );
    return items;
}