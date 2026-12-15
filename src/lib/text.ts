/**
 * Utilitaires de texte, sûrs côté serveur comme côté navigateur.
 *
 * ⚠️ Ces fonctions servent à EXTRAIRE du texte (descriptions, extraits, validation).
 * Elles ne rendent jamais un HTML sûr : pour afficher du HTML, utiliser
 * `sanitizeRichText` (src/lib/sanitize.ts).
 */

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  laquo: "«",
  raquo: "»",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

export function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith("#")) {
      const isHex = entity[1]?.toLowerCase() === "x";
      const code = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

/** Convertit du HTML (Quill) en texte brut, espaces normalisés. */
export function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return "";
  const withoutBlocks = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>|<br\s*\/?>/gi, " ");
  const text = decodeHtmlEntities(withoutBlocks.replace(/<[^>]*>/g, ""));
  return text.replace(/\s+/g, " ").trim();
}

/** Vrai si le HTML ne contient ni texte ni image (ex. `<p><br></p>` renvoyé par Quill). */
export function isBlankHtml(html: string | null | undefined): boolean {
  if (!html) return true;
  return htmlToPlainText(html) === "" && !/<img\b/i.test(html);
}

/** Coupe un texte à `max` caractères, de préférence à la fin d'un mot. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s.,;:!?-]+$/, "")}…`;
}

/** Extrait de HTML prêt pour les descriptions SEO et les cartes. */
export function excerpt(html: string | null | undefined, max = 150): string {
  return truncate(htmlToPlainText(html), max);
}

/** Normalise pour la recherche : minuscules, sans accents. */
export function normalizeForSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
