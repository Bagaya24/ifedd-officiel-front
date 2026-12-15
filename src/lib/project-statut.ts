export type ProjectStatut = "planifie" | "en_cours" | "termine";

export const STATUT_LABEL: Record<ProjectStatut, string> = {
    planifie: "À venir",
    en_cours: "En cours",
    termine: "Terminé",
};

/** Filtre de la page /projets → statut du backend. */
export const FILTER_TO_STATUT: Record<"ongoing" | "upcoming" | "finished", ProjectStatut> = {
    ongoing: "en_cours",
    upcoming: "planifie",
    finished: "termine",
};