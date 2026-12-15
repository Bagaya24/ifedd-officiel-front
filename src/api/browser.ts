import { browserHttp } from "@/lib/api/browser";
import { createArticlesApi } from "./articles";
import { createGalleryApi } from "./gallery";
import { createPartenairesApi } from "./partenaires";
import { createRapportsApi } from "./rapports";
import { createNewsletterApi } from "./newsletter";
import { createProjectsApi } from "./projects";
import { createOffresApi } from "./offres";
import { createCandidatureApi } from "./candidature";

/**
 * API utilisable dans les composants clients (via les hooks de `src/hooks`).
 * Les requêtes passent par le proxy same-origin `/api/backend`.
 */
export const browserApi = {
  articles: createArticlesApi(browserHttp),
  gallery: createGalleryApi(browserHttp),
  rapports: createRapportsApi(browserHttp),
  partenaires: createPartenairesApi(browserHttp),
  projets: createProjectsApi(browserHttp),
  offres: createOffresApi(browserHttp),
  candidature: createCandidatureApi(browserHttp),
  newsletter: createNewsletterApi(browserHttp),
};
