import { z } from "zod";
import { idSchema, nullableString } from "./common";

export const typeContratSchema = z.enum(["cdi", "cdd", "stage", "consultance", "benevolat"]);
export const etatOffreSchema = z.enum(["brouillon", "ouverte", "expiree", "cloturee"]);

/**
 * Offre d'emploi (`/v1/offres` et `/v1/offres/{slug}`).
 * `description`/`missions`/`profil` n'apparaissent que sur le détail.
 */
export const offreSchema = z
    .object({
        id: idSchema,
        reference: z.string(),
        slug: z.string(),
        titre: z.string(),
        type_contrat: typeContratSchema,
        lieu: nullableString,
        nb_postes: z.number(),
        projet_id: z.number().nullish(),
        projet_slug: nullableString,
        projet_titre: nullableString,
        date_limite: nullableString,
        published_at: nullableString,
        etat: etatOffreSchema,
        description: nullableString,
        missions: nullableString,
        profil: nullableString,
        lettre_requise: z.boolean().nullish(),
        autres_documents_autorises: z.boolean().nullish(),
    })
    .transform(({
        titre, type_contrat, nb_postes, projet_id, projet_slug, projet_titre, lieu,
        date_limite, published_at, lettre_requise, autres_documents_autorises, ...rest
    }) => ({
        ...rest,
        title: titre,
        contractType: type_contrat,
        positions: nb_postes,
        projectId: projet_id ?? null,
        projectSlug: projet_slug,
        projectTitle: projet_titre,
        location: lieu,
        deadline: date_limite,
        publishedAt: published_at,
        lettreRequise: lettre_requise ?? false,
        autresDocumentsAutorises: autres_documents_autorises ?? false,
    }));

export const offreListSchema = z.array(offreSchema);