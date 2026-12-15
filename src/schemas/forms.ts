import { z } from "zod";
import {
  ACCEPTED_DOCUMENT_TYPES,
  ACCEPTED_IMAGE_TYPES,
  MAX_COMMENT_LENGTH,
  MAX_DOCUMENT_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_PSEUDO_LENGTH,
  MAX_TITLE_LENGTH,
} from "@/lib/constants";
import { isBlankHtml } from "@/lib/text";

/** `File` n'existe pas partout : on évite `z.instanceof(File)` évalué à l'import. */
const fileSchema = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File,
  "Un fichier est requis.",
);

export const imageFileSchema = fileSchema
  .refine(
    (file) => (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type),
    "Format d'image non supporté (JPEG, PNG, WebP ou GIF).",
  )
  .refine(
    (file) => file.size <= MAX_IMAGE_SIZE_BYTES,
    `L'image ne doit pas dépasser ${MAX_IMAGE_SIZE_BYTES / 1024 / 1024} Mo.`,
  );

export const documentFileSchema = fileSchema
  .refine(
    (file) => (ACCEPTED_DOCUMENT_TYPES as readonly string[]).includes(file.type),
    "Le document doit être au format PDF.",
  )
  .refine(
    (file) => file.size <= MAX_DOCUMENT_SIZE_BYTES,
    `Le document ne doit pas dépasser ${MAX_DOCUMENT_SIZE_BYTES / 1024 / 1024} Mo.`,
  );

const titleSchema = z
  .string()
  .trim()
  .min(1, "Le titre est obligatoire.")
  .max(MAX_TITLE_LENGTH, `Le titre ne doit pas dépasser ${MAX_TITLE_LENGTH} caractères.`);

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide (format AAAA-MM-JJ).");

// ---------------------------------------------------------------- Authentification
export const loginSchema = z.object({
  username: z.string().trim().min(1, "Le nom d'utilisateur est obligatoire.").max(150),
  password: z.string().min(1, "Le mot de passe est obligatoire.").max(256),
});

// ---------------------------------------------------------------- Articles
export const articleCreateSchema = z.object({
  title: titleSchema,
  content: z.string().refine((html) => !isBlankHtml(html), "Le contenu est obligatoire."),
  image: imageFileSchema,

});

export const articleUpdateSchema = z.object({
  title: titleSchema,
  content: z.string().refine((html) => !isBlankHtml(html), "Le contenu est obligatoire."),
});

// ---------------------------------------------------------------- Commentaires
export const commentCreateSchema = z.object({
  pseudo: z
    .string()
    .trim()
    .min(2, "Le pseudo doit contenir au moins 2 caractères.")
    .max(MAX_PSEUDO_LENGTH, `Le pseudo ne doit pas dépasser ${MAX_PSEUDO_LENGTH} caractères.`),
  content: z
    .string()
    .trim()
    .min(1, "Le commentaire est vide.")
    .max(MAX_COMMENT_LENGTH, `Le commentaire ne doit pas dépasser ${MAX_COMMENT_LENGTH} caractères.`),
});

// ---------------------------------------------------------------- Galerie / rapports / partenaires
export const photoCreateSchema = z.object({
  legend: titleSchema,
  image: imageFileSchema,

});

export const rapportCreateSchema = z.object({
  title: titleSchema,
  image: imageFileSchema,
  document: documentFileSchema,
  date: isoDateSchema.optional(),
});

export const partenaireCreateSchema = z.object({
  name: titleSchema,
  logo: imageFileSchema,

});
