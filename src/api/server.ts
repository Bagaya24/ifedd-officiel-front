import "server-only";
import { serverHttp } from "@/lib/api/server";
import { createArticlesApi } from "./articles";
import { createAuthBackendApi } from "./auth-backend";
import { createGalleryApi } from "./gallery";
import { createPartenairesApi } from "./partenaires";
import { createProjectsApi } from "./projects";
import { createRapportsApi } from "./rapports";
import { createOffresApi } from "./offres";
import { createNewsletterApi } from "./newsletter";

/**
 * API utilisable dans les Server Components, Route Handlers et Server Actions.
 * Appelle directement le backend ; les lectures publiques profitent du cache Next.js.
 */
export const serverApi = {
  articles: createArticlesApi(serverHttp),
  gallery: createGalleryApi(serverHttp),
  rapports: createRapportsApi(serverHttp),
  partenaires: createPartenairesApi(serverHttp),
  projects: createProjectsApi(serverHttp),
  offres: createOffresApi(serverHttp),
  newsletter: createNewsletterApi(serverHttp),
  auth: createAuthBackendApi(serverHttp),
};
