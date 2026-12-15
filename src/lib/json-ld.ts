/** Sérialise des données structurées pour une balise `<script type="application/ld+json">`. */
export function toJsonLd(data: Record<string, unknown>): string {
    // « < » échappé : empêche qu'un titre contenant « </script> » ferme la balise.
    return JSON.stringify(data).replaceAll("<", "\\u003c");
}