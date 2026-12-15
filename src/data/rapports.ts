import "server-only";
import { serverApi } from "@/api/server";
import { safely } from "@/lib/safe";
import type { Rapport } from "@/types";

export async function getRapports(): Promise<Rapport[]> {
    const { items } = await safely(
        () => serverApi.rapports.list({ limit: 50 }),
        { items: [] as Rapport[], total: 0 },
        "rapports",
    );
    return items;
}