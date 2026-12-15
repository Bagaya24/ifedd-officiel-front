import type { ResourceId } from "@/types";

const id = (value: ResourceId) => encodeURIComponent(String(value));

export const endpoints = {
  auth: {
    token: "connexion/token", // (legacy, inchangé)
  },
  articles: {
    list: "v1/articles",
    detail: (articleId: ResourceId) => `v1/articles/${id(articleId)}`,
    create: "v1/articles",
    update: (articleId: ResourceId) => `v1/articles/${id(articleId)}`,
    remove: (articleId: ResourceId) => `v1/articles/${id(articleId)}`,
    uploadImage: "v1/articles/upload-image",
    comments: (articleId: ResourceId) => `v1/articles/${id(articleId)}/comments`,
    addComment: (articleId: ResourceId) => `v1/articles/${id(articleId)}/comments`,
    likes: (articleId: ResourceId) => `v1/articles/${id(articleId)}/likes`,
    like: (articleId: ResourceId) => `v1/articles/${id(articleId)}/like`,
    unlike: (articleId: ResourceId) => `v1/articles/${id(articleId)}/like`,
  },
  gallery: {
    list: "v1/gallery",
    create: "v1/gallery",
    remove: (photoId: ResourceId) => `v1/gallery/${id(photoId)}`,
  },
  rapports: {
    list: "v1/rapports",
    create: "v1/rapports",
    remove: (rapportId: ResourceId) => `v1/rapports/${id(rapportId)}`,
  },
  partenaires: {
    list: "v1/partenaires",
    create: "v1/partenaires",
    remove: (partenaireId: ResourceId) => `v1/partenaires/${id(partenaireId)}`,
  },
  projets: {
    list: "v1/projets",
    detail: (slug: string) => `v1/projets/${encodeURIComponent(slug)}`,
    adminList: "v1/admin/projets",
    adminDetail: (projetId: ResourceId) => `v1/admin/projets/${id(projetId)}`,
    create: "v1/projets",
    update: (projetId: ResourceId) => `v1/projets/${id(projetId)}`,
    remove: (projetId: ResourceId) => `v1/projets/${id(projetId)}`,
    cover: (projetId: ResourceId) => `v1/projets/${id(projetId)}/cover`,
  },
  offres: {
    list: "v1/offres",
    detail: (slug: string) => `v1/offres/${encodeURIComponent(slug)}`,
    candidature: (slug: string) => `v1/offres/${encodeURIComponent(slug)}/candidatures`,
    adminList: "v1/admin/offres",
    adminDetail: (offreId: ResourceId) => `v1/admin/offres/${id(offreId)}`,
    create: "v1/offres",
    update: (offreId: ResourceId) => `v1/offres/${id(offreId)}`,
    remove: (offreId: ResourceId) => `v1/offres/${id(offreId)}`,
    publish: (offreId: ResourceId) => `v1/offres/${id(offreId)}/publier`,
    close: (offreId: ResourceId) => `v1/offres/${id(offreId)}/cloturer`,
  },
  candidatures: {
    adminList: (offreId: ResourceId) => `v1/admin/offres/${id(offreId)}/candidatures`,
    adminDetail: (candidatureId: ResourceId) => `v1/admin/candidatures/${id(candidatureId)}`,
    updateStatut: (candidatureId: ResourceId) => `v1/admin/candidatures/${id(candidatureId)}`,
    remove: (candidatureId: ResourceId) => `v1/admin/candidatures/${id(candidatureId)}`,
    documentUrl: (candidatureId: ResourceId, documentId: ResourceId) =>
      `v1/admin/candidatures/${id(candidatureId)}/documents/${id(documentId)}/url`,
  },
  newsletter: {
    subscribe: "v1/newsletter/subscribe",
    confirm: (token: string) => `v1/newsletter/confirm/${encodeURIComponent(token)}`,
    unsubscribeInfo: (token: string) => `v1/newsletter/unsubscribe/${encodeURIComponent(token)}`,
    unsubscribe: (token: string) => `v1/newsletter/unsubscribe/${encodeURIComponent(token)}`,
  },
} as const;

export const cacheTags = {
  articles: "articles",
  gallery: "gallery",
  rapports: "rapports",
  partenaires: "partenaires",
  projets: "projets",
  offres: "offres",
} as const;

export type CacheTag = (typeof cacheTags)[keyof typeof cacheTags];