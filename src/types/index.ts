/**
 * Types du domaine. Les schémas Zod (`src/schemas`) sont la source de vérité.
 */
import { type z } from "zod";
import type {
  articleSchema,
  commentSchema,
  likeStatusSchema,
  uploadedImageSchema,
} from "@/schemas/article";
import type { backendTokenSchema, sessionSchema } from "@/schemas/auth";
import type {
  articleCreateSchema,
  articleUpdateSchema,
  commentCreateSchema,
  loginSchema,
  partenaireCreateSchema,
  photoCreateSchema,
  rapportCreateSchema,
} from "@/schemas/forms";
import type { photoSchema } from "@/schemas/gallery";
import type { newsletterSubscribeSchema, unsubscribeInfoSchema } from "@/schemas/newsletter";
import type { offreSchema } from "@/schemas/offre";
import type { partenaireSchema } from "@/schemas/partenaire";
import type { projectSchema } from "@/schemas/project";
import type { rapportSchema } from "@/schemas/rapport";
import { type candidatureListItemSchema, type candidatureReadSchema, type documentReadSchema, type documentUrlSchema, type statutCandidatureSchema } from "@/schemas/candidature";

// ---- Ressources (sortie des schémas)
export type Article = z.output<typeof articleSchema>;
export type ArticleComment = z.output<typeof commentSchema>;
export type LikeStatus = z.output<typeof likeStatusSchema>;
/** Clé R2 renvoyée par `articles/upload-image`. */
export type UploadedImage = z.output<typeof uploadedImageSchema>;
export type Photo = z.output<typeof photoSchema>;
export type Rapport = z.output<typeof rapportSchema>;
export type Partenaire = z.output<typeof partenaireSchema>;
export type Project = z.output<typeof projectSchema>;
export type Offre = z.output<typeof offreSchema>;
export type Session = z.output<typeof sessionSchema>;

/** Identifiant d'une ressource (numérique ou texte). */
export type ResourceId = Article["id"];

// ---- Entrées des formulaires
export type LoginInput = z.output<typeof loginSchema>;
export type ArticleCreateInput = z.output<typeof articleCreateSchema>;
export type ArticleUpdateInput = z.output<typeof articleUpdateSchema>;
export type CommentCreateInput = z.output<typeof commentCreateSchema>;
export type PhotoCreateInput = z.output<typeof photoCreateSchema>;
export type RapportCreateInput = z.output<typeof rapportCreateSchema>;
export type PartenaireCreateInput = z.output<typeof partenaireCreateSchema>;
export type NewsletterSubscribeInput = z.output<typeof newsletterSubscribeSchema>;
export type UnsubscribeInfo = z.output<typeof unsubscribeInfoSchema>;
export type StatutCandidature = z.output<typeof statutCandidatureSchema>;
export type CandidatureDocument = z.output<typeof documentReadSchema>;
export type Candidature = z.output<typeof candidatureListItemSchema>;
export type CandidatureDetail = z.output<typeof candidatureReadSchema>;
export type DocumentUrl = z.output<typeof documentUrlSchema>;

/** Résultat de `connexion/token` : jeton + utilisateur renvoyé par le serveur. */
export type BackendToken = z.output<typeof backendTokenSchema>;

export interface MutationMessage {
  message: string | null;
}

export interface Page<T> {
  items: T[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}