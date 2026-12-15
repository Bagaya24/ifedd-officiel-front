import { z } from "zod";

/** Formulaire d'abonnement (le backend normalise l'e-mail côté serveur). */
export const newsletterSubscribeSchema = z
    .object({
        email: z.email("Adresse e-mail invalide").max(254),
        articles: z.boolean().default(true),
        offres: z.boolean().default(true),
        projets: z.boolean().default(true),
    })
    .refine(
        (value) => value.articles || value.offres || value.projets,
        "Choisissez au moins une préférence",
    );

/** `GET /v1/newsletter/unsubscribe/{token}` → l'e-mail à afficher sur la page de confirmation. */
export const unsubscribeInfoSchema = z.object({
    email: z.string(),
});