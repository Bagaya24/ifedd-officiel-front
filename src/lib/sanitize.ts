import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Nettoyage du HTML éditorial (éditeur Quill) avant affichage.
 * Remplace l'usage direct de `dangerouslySetInnerHTML` sur des données de l'API :
 * le contenu est filtré par liste blanche, côté serveur, avant d'atteindre le navigateur.
 */
const LENGTH = /^\d+(\.\d+)?(px|%|em|rem)$/;

const options: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "p", "br", "hr",
    "strong", "b", "em", "i", "u", "s", "strike", "blockquote",
    "ul", "ol", "li", "a", "img", "span", "div",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "width", "height", "style", "loading"],
    li: ["data-list"],
    "*": ["class", "style"],
  },
  // Classes produites par Quill (alignement, indentation, éléments d'interface).
  allowedClasses: {
    "*": ["ql-align-*", "ql-indent-*", "ql-direction-*", "ql-ui"],
  },
  allowedStyles: {
    img: {
      width: [LENGTH],
      height: [LENGTH],
      display: [/^(block|inline|inline-block)$/],
      float: [/^(left|right|none)$/],
      margin: [/^[\d\s.a-z%-]+$/i],
    },
    "*": {
      "text-align": [/^(left|right|center|justify)$/],
    },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
    img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }),
  },
};

export function sanitizeRichText(html: string | null | undefined): string {
  if (!html) return "";
  return sanitizeHtml(html, options);
}
