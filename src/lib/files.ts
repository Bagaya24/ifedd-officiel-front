import { publicEnv } from "./env";

/**
 * Construit l'URL publique d'un fichier hébergé (image, PDF…).
 * Renvoie `null` si le chemin est vide : plus de `…/undefined` dans les `src`.
 */
export function fileUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
    // Fichiers locaux du dossier public/images (images de démonstration, par exemple).
  if (path.startsWith("/images/")) return path;
  const base = publicEnv.filesUrl.replace(/\/+$/, "");
  if (!base) return null;
  return `${base}/${path.replace(/^\/+/, "")}`;
}
