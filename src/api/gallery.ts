import { cacheTags, endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { REVALIDATE } from "@/lib/constants";
import { toFormData } from "@/lib/form-data";
import { voidSchema } from "@/schemas/common";
import { photoSchema } from "@/schemas/gallery";
import type { Photo, PhotoCreateInput, ResourceId } from "@/types";

export function createGalleryApi(http: HttpClient) {
  const cache = { revalidate: REVALIDATE.content, tags: [cacheTags.gallery] };

  return {
    list: ({ signal, limit = 100, offset = 0 }: { signal?: AbortSignal; limit?: number; offset?: number } = {}) =>
      http.list<Photo>(endpoints.gallery.list,
        {
          itemSchema: photoSchema,
          next: cache,
          signal,
          query: { limit, offset }
        }),

    create: (input: PhotoCreateInput) =>
      http.post(
        endpoints.gallery.create,
        toFormData({
          image: input.image,
          legend: input.legend,
        }),
        { schema: photoSchema, auth: true },
      ),

    remove: (id: ResourceId) =>
      http.delete(endpoints.gallery.remove(id), { schema: voidSchema, auth: true }),
  };
}

export type GalleryApi = ReturnType<typeof createGalleryApi>;
