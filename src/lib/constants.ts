/** Constantes métier partagées (serveur et navigateur). */

export const SITE_NAME = "IFEDD";
export const SITE_FULL_NAME =
  "Initiative des Femmes Entrepreneurs pour le Développement Durable";

/** Auteur affiché par défaut sur les articles publiés depuis l'administration. */
export const DEFAULT_ARTICLE_AUTHOR = "communication IFEDD";

export const MAX_TITLE_LENGTH = 250;
export const MAX_COMMENT_LENGTH = 1000;
export const MAX_PSEUDO_LENGTH = 50;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo
export const MAX_DOCUMENT_SIZE_BYTES = 25 * 1024 * 1024; // 25 Mo
/** Taille maximale d'une requête transitant par le proxy /api/backend. */
export const MAX_PROXY_BODY_BYTES = 30 * 1024 * 1024; // 30 Mo

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;
export const ACCEPTED_DOCUMENT_TYPES = ["application/pdf"] as const;

/** Durées de revalidation du cache de données Next.js (secondes). */
export const REVALIDATE = {
  /** Contenus éditoriaux : articles, galerie, rapports, partenaires. */
  content: 300,
} as const;

/** Délais réseau (millisecondes). */
export const TIMEOUT_MS = {
  default: 30_000,
  upload: 120_000,
} as const;

/** Clé localStorage historique : conservée pour ne pas perdre les « j'aime » des visiteurs. */
export const LIKED_ARTICLES_STORAGE_KEY = "liked_articles";

