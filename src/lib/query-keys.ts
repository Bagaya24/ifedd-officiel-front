import type { ResourceId } from "@/types";

/** Clés TanStack Query centralisées : invalider `all` invalide toute la ressource. */
export const queryKeys = {
  session: ["session"] as const,
  articles: {
    all: ["articles"] as const,
    list: ["articles", "list"] as const,
    comments: (id: ResourceId) => ["articles", "comments", String(id)] as const,
    likes: (id: ResourceId) => ["articles", "likes", String(id)] as const,
  },
  gallery: { all: ["gallery"] as const, list: ["gallery", "list"] as const },
  rapports: { all: ["rapports"] as const, list: ["rapports", "list"] as const },
  partenaires: { all: ["partenaires"] as const, list: ["partenaires", "list"] as const },
  projets: { all: ["projets"], list: ["projets", "list"] as const },
  offres: { all: ["offres"], list: ["offres", "list"] as const },
  candidatures: { all: ["candidatures"], list: ["candidatures", "list"] as const }
} as const;
