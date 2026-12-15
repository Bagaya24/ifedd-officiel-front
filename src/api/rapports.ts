import { cacheTags, endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { REVALIDATE } from "@/lib/constants";
import { toFormData } from "@/lib/form-data";
import { todayISO } from "@/lib/format";
import { voidSchema } from "@/schemas/common";
import { rapportSchema } from "@/schemas/rapport";
import type { Rapport, RapportCreateInput, ResourceId } from "@/types";

export function createRapportsApi(http: HttpClient) {
  const cache = { revalidate: REVALIDATE.content, tags: [cacheTags.rapports] };

  return {
    list: ({ signal, limit = 50, offset = 0 }: { signal?: AbortSignal; limit?: number; offset?: number } = {}) =>
      http.list<Rapport>(endpoints.rapports.list,
        {
          itemSchema: rapportSchema,
          next: cache,
          signal,
          query: { limit, offset }
        }),
    create: (input: RapportCreateInput) =>
      http.post(
        endpoints.rapports.create,
        toFormData({
          title: input.title,
          image: input.image,
          document: input.document,
          date: input.date ?? todayISO(),
        }),
        { schema: rapportSchema, auth: true },
      ),

    remove: (id: ResourceId) =>
      http.delete(endpoints.rapports.remove(id), { schema: voidSchema, auth: true }),
  };
}

export type RapportsApi = ReturnType<typeof createRapportsApi>;
