import "server-only";
import { z } from "zod";

const apiUrlSchema = z.url();
export interface ServerEnv {
  /** URL de base du backend, sans slash final. */
  apiUrl: string;
  /** Secret partagé avec le backend pour transmettre l'IP du visiteur. */
  frontendProxySecret: string;
}

let cached: ServerEnv | undefined;

/**
 * Lit et valide les variables serveur. Évaluée à la demande (et non à l'import)
 * pour ne pas casser les outils qui chargent le module sans environnement.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const raw = process.env.API_URL;
  if (!raw) {
    throw new Error(
      "API_URL est absente. Créez un fichier .env.local à la racine du projet (à côté de package.json) " +
      "avec API_URL=https://votre-api, puis redémarrez `yarn dev`. " +
      "(Ancien nom dans le projet Vite : VITE_URL.)",
    );
  }
  if (!apiUrlSchema.safeParse(raw).success) {
    throw new Error(
      `API_URL est invalide : « ${raw} ». Elle doit être une URL complète qui commence par ` +
      "http:// ou https://, par exemple https://api.example.org.",
    );
  }

  cached = { 
    apiUrl: raw.replace(/\/+$/, ""),
    frontendProxySecret: (process.env.FRONTEND_PROXY_SECRET ?? "").trim(),
  };
  return cached;
}