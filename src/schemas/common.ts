import { z } from "zod";

/** Identifiant renvoyé par le backend (numérique ou texte selon la ressource). */
export const idSchema = z.union([z.number(), z.string()]);

/** Chaîne optionnelle normalisée : `undefined` / `null` deviennent `null`. */
export const nullableString = z
  .string()
  .nullish()
  .transform((value) => value ?? null);

/** Extrait un éventuel champ `message` d'une réponse de mutation. */
export const messageSchema = z.unknown().transform((value): { message: string | null } => {
  if (typeof value === "string") return { message: value };
  if (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return { message: value.message };
  }
  return { message: null };
});

/** Réponse dont le contenu n'a pas d'importance (suppressions, par exemple). */
export const voidSchema = z.unknown().transform((): void => undefined);
