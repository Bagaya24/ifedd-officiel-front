import { z } from "zod";

const MAX_DOC_BYTES = 5 * 1024 * 1024; // 5 Mo (MAX_DOC_BYTES backend)
const MAX_AUTRES = 5;                  // MAX_AUTRES_DOCUMENTS backend

export const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const DOC_TYPES = ["application/pdf", DOCX_TYPE] as const;
const OTHER_TYPES = ["application/pdf", DOCX_TYPE, "image/jpeg", "image/png"] as const;

const fileSchema = z.custom<File>(
    (value) => typeof File !== "undefined" && value instanceof File,
    "Un fichier est requis.",
);

const docFile = fileSchema
    .refine((file) => (DOC_TYPES as readonly string[]).includes(file.type), "Format non accepté (PDF ou DOCX).")
    .refine((file) => file.size <= MAX_DOC_BYTES, "Fichier trop volumineux (5 Mo maximum).");

const autreFile = fileSchema
    .refine((file) => (OTHER_TYPES as readonly string[]).includes(file.type), "Format non accepté (PDF, DOCX, JPG ou PNG).")
    .refine((file) => file.size <= MAX_DOC_BYTES, "Fichier trop volumineux (5 Mo maximum).");

const PHONE = /^[0-9+()\-.\s]{6,30}$/;

export const candidatureFormSchema = z.object({
    nom_complet: z.string().trim().min(2, "Le nom complet est obligatoire.").max(150),
    email: z.string().trim().email("Adresse e-mail invalide.").max(254),
    telephone: z.string().trim().regex(PHONE, "Numéro de téléphone invalide."),
    message: z.string().trim().max(1000).optional(),
    consentement: z.boolean().refine((value) => value, "Vous devez accepter le traitement de vos données."),
    cv: docFile,
    lettre_motivation: docFile.optional(),
    autres_documents: z.array(autreFile).max(MAX_AUTRES).optional(),
});

/** Réponse `CandidatureCreated`. */
export const candidatureCreatedSchema = z.object({
    reference: z.string(),
    offre_reference: z.string(),
    message: z.string(),
});

import { idSchema, nullableString } from "./common";

export const statutCandidatureSchema = z.enum(["nouvelle", "vue", "preselectionnee", "rejetee", "retenue"]);
export type StatutCandidature = z.infer<typeof statutCandidatureSchema>;

export const documentReadSchema = z
    .object({
        id: idSchema,
        type: z.enum(["cv", "lettre", "autre"]),
        original_name: z.string(),
        content_type: z.string(),
        size_bytes: z.number(),
        created_at: z.string(),
    })
    .transform(({ original_name, content_type, size_bytes, created_at, ...rest }) => ({
        ...rest,
        originalName: original_name,
        contentType: content_type,
        sizeBytes: size_bytes,
        createdAt: created_at,
    }));

export const candidatureListItemSchema = z
    .object({
        id: idSchema,
        reference: z.string(),
        offre_id: z.number(),
        nom_complet: nullableString,
        email: nullableString,
        telephone: nullableString,
        statut: statutCandidatureSchema,
        nb_documents: z.number(),
        created_at: z.string(),
        purged_at: nullableString,
    })
    .transform(({ offre_id, nom_complet, nb_documents, created_at, purged_at, ...rest }) => ({
        ...rest,
        offreId: offre_id,
        nomComplet: nom_complet,
        nbDocuments: nb_documents,
        createdAt: created_at,
        purgedAt: purged_at,
    }));

export const candidatureReadSchema = z
    .object({
        id: idSchema,
        reference: z.string(),
        offre_id: z.number(),
        nom_complet: nullableString,
        email: nullableString,
        telephone: nullableString,
        statut: statutCandidatureSchema,
        nb_documents: z.number(),
        created_at: z.string(),
        purged_at: nullableString,
        message: nullableString,
        consent_at: z.string(),
        consent_version: z.string(),
        documents: z.array(documentReadSchema),
    })
    .transform(
        ({
            offre_id, nom_complet, nb_documents, created_at, purged_at,
            consent_at, consent_version, ...rest
        }) => ({
            ...rest,
            offreId: offre_id,
            nomComplet: nom_complet,
            nbDocuments: nb_documents,
            createdAt: created_at,
            purgedAt: purged_at,
            consentAt: consent_at,
            consentVersion: consent_version,
        }),
    );

export const documentUrlSchema = z
    .object({ url: z.string(), expires_in: z.number(), filename: z.string() })
    .transform(({ expires_in, ...rest }) => ({ ...rest, expiresIn: expires_in }));