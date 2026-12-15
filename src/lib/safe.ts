import { isApiError } from "./api/errors";

/**
 * Exécute une lecture de données et renvoie `fallback` en cas d'échec, pour qu'une API
 * indisponible n'empêche ni le build ni l'affichage de la page (la section se masque).
 * Un 404 (endpoint pas encore disponible) n'est pas journalisé.
 */
export async function safely<T>(task: () => Promise<T>, fallback: T, label: string): Promise<T> {
  try {
    return await task();
  } catch (error) {
    if (!(isApiError(error) && error.status === 404)) {
      console.error(`[${label}] lecture impossible`, error);
    }
    return fallback;
  }
}