import type { CacheTag } from "./endpoints";

export interface ProxyRule {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  pattern: RegExp;
  /** Exige une session administrateur (cookie) avant de contacter le backend. */
  auth: boolean;
  revalidate?: CacheTag;
}

const NUM = "[0-9]+";
const SLUG = "[a-z0-9-]+";
const TOKEN = "[A-Za-z0-9_-]+";

export const PROXY_RULES: readonly ProxyRule[] = [
  // --- Articles : lecture publique
  { method: "GET", pattern: /^v1\/articles$/, auth: false },
  { method: "GET", pattern: new RegExp(`^v1/articles/${NUM}$`), auth: false },
  { method: "GET", pattern: new RegExp(`^v1/articles/${NUM}/comments$`), auth: false },
  { method: "GET", pattern: new RegExp(`^v1/articles/${NUM}/likes$`), auth: false },
  // --- Articles : interactions publiques
  { method: "POST", pattern: new RegExp(`^v1/articles/${NUM}/comments$`), auth: false },
  { method: "PUT", pattern: new RegExp(`^v1/articles/${NUM}/like$`), auth: false },
  { method: "DELETE", pattern: new RegExp(`^v1/articles/${NUM}/like$`), auth: false },
  // --- Articles : administration
  { method: "POST", pattern: /^v1\/articles$/, auth: true, revalidate: "articles" },
  { method: "PATCH", pattern: new RegExp(`^v1/articles/${NUM}$`), auth: true, revalidate: "articles" },
  { method: "DELETE", pattern: new RegExp(`^v1/articles/${NUM}$`), auth: true, revalidate: "articles" },
  { method: "POST", pattern: /^v1\/articles\/upload-image$/, auth: true },
  // --- Galerie
  { method: "GET", pattern: /^v1\/gallery$/, auth: false },
  { method: "POST", pattern: /^v1\/gallery$/, auth: true, revalidate: "gallery" },
  { method: "DELETE", pattern: new RegExp(`^v1/gallery/${NUM}$`), auth: true, revalidate: "gallery" },
  // --- Rapports
  { method: "GET", pattern: /^v1\/rapports$/, auth: false },
  { method: "POST", pattern: /^v1\/rapports$/, auth: true, revalidate: "rapports" },
  { method: "DELETE", pattern: new RegExp(`^v1/rapports/${NUM}$`), auth: true, revalidate: "rapports" },
  // --- Partenaires
  { method: "GET", pattern: /^v1\/partenaires$/, auth: false },
  { method: "POST", pattern: /^v1\/partenaires$/, auth: true, revalidate: "partenaires" },
  { method: "DELETE", pattern: new RegExp(`^v1/partenaires/${NUM}$`), auth: true, revalidate: "partenaires" },
  // --- Projets : lecture publique
  { method: "GET", pattern: /^v1\/projets$/, auth: false },
  { method: "GET", pattern: new RegExp(`^v1/projets/${SLUG}$`), auth: false },
  { method: "GET", pattern: /^v1\/admin\/projets$/, auth: true },
  { method: "GET", pattern: new RegExp(`^v1/admin/projets/${NUM}$`), auth: true },
  // --- Projets : administration
  { method: "POST", pattern: /^v1\/projets$/, auth: true, revalidate: "projets" },
  { method: "PATCH", pattern: new RegExp(`^v1/projets/${NUM}$`), auth: true, revalidate: "projets" },
  { method: "DELETE", pattern: new RegExp(`^v1/projets/${NUM}$`), auth: true, revalidate: "projets" },
  { method: "PUT", pattern: new RegExp(`^v1/projets/${NUM}/cover$`), auth: true, revalidate: "projets" },
  // --- Offres : lecture publique
  { method: "GET", pattern: /^v1\/offres$/, auth: false },
  { method: "GET", pattern: new RegExp(`^v1/offres/${SLUG}$`), auth: false },
  { method: "POST", pattern: new RegExp(`^v1/offres/${SLUG}/candidatures$`), auth: false },
  // --- Offres : administration
  { method: "GET", pattern: /^v1\/admin\/offres$/, auth: true },
  { method: "GET", pattern: new RegExp(`^v1/admin/offres/${NUM}$`), auth: true },
  { method: "POST", pattern: /^v1\/offres$/, auth: true, revalidate: "offres" },
  { method: "PATCH", pattern: new RegExp(`^v1/offres/${NUM}$`), auth: true, revalidate: "offres" },
  { method: "DELETE", pattern: new RegExp(`^v1/offres/${NUM}$`), auth: true, revalidate: "offres" },
  { method: "POST", pattern: new RegExp(`^v1/offres/${NUM}/publier$`), auth: true, revalidate: "offres" },
  { method: "POST", pattern: new RegExp(`^v1/offres/${NUM}/cloturer$`), auth: true, revalidate: "offres" },
  // ---- Candidatures: administration
  { method: "GET", pattern: new RegExp(`^v1/admin/offres/${NUM}/candidatures$`), auth: true },
  { method: "GET", pattern: new RegExp(`^v1/admin/candidatures/${NUM}$`), auth: true },
  { method: "PATCH", pattern: new RegExp(`^v1/admin/candidatures/${NUM}$`), auth: true },
  { method: "DELETE", pattern: new RegExp(`^v1/admin/candidatures/${NUM}$`), auth: true },
  { method: "GET", pattern: new RegExp(`^v1/admin/candidatures/${NUM}/documents/${NUM}/url$`), auth: true },
  // --- Newsletter : public
  { method: "POST", pattern: /^v1\/newsletter\/subscribe$/, auth: false },
  { method: "GET", pattern: new RegExp(`^v1/newsletter/confirm/${TOKEN}$`), auth: false },
  { method: "GET", pattern: new RegExp(`^v1/newsletter/unsubscribe/${TOKEN}$`), auth: false },
  { method: "POST", pattern: new RegExp(`^v1/newsletter/unsubscribe/${TOKEN}$`), auth: false },
];

export function matchProxyRule(method: string, path: string): ProxyRule | null {
  const upper = method.toUpperCase();
  return PROXY_RULES.find((rule) => rule.method === upper && rule.pattern.test(path)) ?? null;
}