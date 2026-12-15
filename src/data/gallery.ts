import "server-only";
import { cache } from "react";
import { serverApi } from "@/api/server";
import type { Photo } from "@/types";

export const getPhotos = cache(async (): Promise<Photo[]> =>
    (await serverApi.gallery.list({ limit: 100 })).items,
);