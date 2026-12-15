import { cacheTags, endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { REVALIDATE } from "@/lib/constants";
import { toFormData } from "@/lib/form-data";
import { voidSchema } from "@/schemas/common";
import { partenaireSchema } from "@/schemas/partenaire";
import type { Partenaire, PartenaireCreateInput, ResourceId } from "@/types";

export function createPartenairesApi(http: HttpClient) {
  const cache = { revalidate: REVALIDATE.content, tags: [cacheTags.partenaires] };

  return {
    list: ({ signal, limit = 100, offset = 0 }: { signal?: AbortSignal; limit?: number; offset?: number } = {}) =>
      http.list<Partenaire>(endpoints.partenaires.list,
        {
          itemSchema: partenaireSchema,
          next: cache,
          signal,
          query: { limit, offset }
        }),
    create: (input: PartenaireCreateInput) =>
      http.post(
        endpoints.partenaires.create,
        toFormData({
          name: input.name,
          logo: input.logo,
        }),
        { schema: partenaireSchema, auth: true },
      ),

    remove: (id: ResourceId) =>
      http.delete(endpoints.partenaires.remove(id), { schema: voidSchema, auth: true }),
  };
}

export type PartenairesApi = ReturnType<typeof createPartenairesApi>;
