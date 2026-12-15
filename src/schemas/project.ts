import { z } from "zod";
import { idSchema, nullableString } from "./common";
import { partenaireSchema } from "./partenaire";

/** Statut d'un projet (backend) : planifie / en_cours / termine. */
export const statutProjetSchema = z.enum(["planifie", "en_cours", "termine"]);

/**
 * Projet (`/v1/projets` et `/v1/projets/{slug}`).
 * La liste (`ProjetListItem`) n'inclut ni `description`, ni `publie`, ni les horodatages :
 * ces champs sont optionnels ici pour qu'un seul schéma valide les deux réponses.
 */
export const projectSchema = z
  .object({
    id: idSchema,
    slug: z.string(),
    titre: z.string(),
    resume: nullableString,
    description: nullableString,
    statut: statutProjetSchema,
    zone: nullableString,
    date_debut: nullableString,
    date_fin: nullableString,
    image_couverture: nullableString,
    published_at: nullableString,
    publie: z.boolean().nullish(),
    created_at: nullableString,
    updated_at: nullableString,
    partenaires: z.array(partenaireSchema).nullish(),
  })
  .transform(
    ({
      titre, resume, description, zone, date_debut, date_fin,
      image_couverture, published_at, created_at, updated_at, publie, partenaires, ...rest
    }) => ({
      ...rest,
      title: titre,
      resume: resume ?? "",
      description: description ?? "",
      location: zone,
      startDate: date_debut,
      endDate: date_fin,
      image: image_couverture,
      publishedAt: published_at,
      createdAt: created_at,
      updatedAt: updated_at,
      publie: publie ?? false,
      partenaires: partenaires ?? [],
    }),
  );

export const projectListSchema = z.array(projectSchema);