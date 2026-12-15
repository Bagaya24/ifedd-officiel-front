/** Contenu de la page d'accueil : à propos et axes d'intervention. */

export interface TextSegment {
    text: string;
    /** Mot-clé mis en avant (couleur de la marque). */
    emphasis?: boolean;
}

export const aboutStatement: readonly TextSegment[] = [
    { text: "Initiative des Femmes Entrepreneurs pour le Développement Durable (IFEDD)", emphasis: true },
    { text: " est une organisation non gouvernementale de " },
    { text: "droit congolais", emphasis: true },
    { text: ", créée en 2016 à Goma. Elle œuvre dans les domaines " },
    { text: "humanitaire", emphasis: true },
    { text: " et du " },
    { text: "développement durable", emphasis: true },
    { text: "." },
];

export type PillarKey = "objectif" | "mission" | "vision";

export const aboutPillars: readonly { key: PillarKey; title: string; text: string }[] = [
    {
        key: "objectif",
        title: "Objectif",
        text: "Contribuer à l’amélioration de la qualité de vie des communautés affectées par les conflits et l’exploitation des ressources naturelles.",
    },
    {
        key: "mission",
        title: "Mission",
        text: "Notre mission est d’influencer et promouvoir le respect des droits humains, l’autonomisation des communautés impactées par les conflits et l’exploitation des ressources naturelles.",
    },
    {
        key: "vision",
        title: "Vision",
        text: "Notre vision est d’assurer la bonne gestion des ressources naturelles en tenant compte du développement des communautés et de la protection de l’environnement.",
    },
];

export type AxisIconKey =
    | "mountains" | "food" | "health" | "coins" | "rights"
    | "tree" | "water" | "cpu" | "globe" | "megaphone";

export interface InterventionAxis {
    title: string;
    icon: AxisIconKey;
    /** Couleur de l'axe (icône, halo, anneau) : celle de l'ancien site. */
    color: string;
    /** Variante assombrie de la même teinte, pour le TEXTE (contraste suffisant sur fond blanc). */
    ink: string;
}

export const interventionAxes: readonly InterventionAxis[] = [
    { title: "La bonne gouvernance des ressources naturelles", icon: "mountains", color: "#a46904", ink: "#a46904" },
    { title: "Sécurité alimentaire", icon: "food", color: "#ab003c", ink: "#ab003c" },
    { title: "Santé", icon: "health", color: "#ff6333", ink: "#c2410c" },
    { title: "Relèvement socio-économique", icon: "coins", color: "#ff9100", ink: "#b45309" },
    { title: "Droits humains et protection", icon: "rights", color: "#6fbf73", ink: "#2e7d32" },
    { title: "Environnement", icon: "tree", color: "#506c7f", ink: "#506c7f" },
    { title: "Eau, hygiène et assainissement", icon: "water", color: "#2196f3", ink: "#0369a1" },
    { title: "Innovation et technologie", icon: "cpu", color: "#1769aa", ink: "#1769aa" },
    { title: "Cohésion sociale et consolidation de la paix", icon: "globe", color: "#2979ff", ink: "#1d4ed8" },
    { title: "Plaidoyers", icon: "megaphone", color: "#2a3eb1", ink: "#2a3eb1" },
];