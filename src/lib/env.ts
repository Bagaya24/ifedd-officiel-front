/**
 * Variables d'environnement PUBLIQUES (exposées au navigateur).
 * Les accès `process.env.NEXT_PUBLIC_*` doivent rester littéraux : Next.js
 * les remplace statiquement au build.
 */
export const publicEnv = {
  /** URL de base des fichiers (images, PDF) hébergés par le backend / le cloud. */
  filesUrl: process.env.NEXT_PUBLIC_FILES_URL ?? "",
  /** URL canonique du site, sans slash final. */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ifedd-rdc.org").replace(/\/+$/, ""),
  /** Identifiant Google Analytics (vide = désactivé). */
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? "",
  /** Clé SITE Turnstille (publique). Vide = widget désactivé (dev). */
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
} as const;
