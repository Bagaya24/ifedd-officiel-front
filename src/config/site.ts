import { formatHour } from "@/lib/hours-format";

export interface NavItem {
    label: string;
    href: string;
    activeFor?: readonly string[];
}

export const mainNav: readonly NavItem[] = [
    { label: "Articles", href: "/articles", activeFor: ["/articles", "/article"] },
    { label: "Projets", href: "/projets", activeFor: ["/projets", "/projet"] },
    { label: "Galeries", href: "/galleries", activeFor: ["/galleries"] },
    { label: "Applications", href: "/applications", activeFor: ["/applications"] },
    { label: "Offres", href: "/offres", activeFor: ["/offres"] }
];

export const footerNav: readonly NavItem[] = [{
    label: "Accueil", href: "/"
}, ...mainNav]

export type AdminNavKey = "articles" | "photos" | "partenaires" | "rapports" | "projets" | "offres" | "candidatures";

export const adminNav: readonly (NavItem & { key: AdminNavKey })[] = [
    { key: "articles", label: "Articles", href: "/publication/article" },
    { key: "photos", label: "Photos", href: "/publication/photo" },
    { key: "partenaires", label: "Partenaires", href: "/publication/partenaire" },
    { key: "rapports", label: "Rapports", href: "/publication/rapport" },
    { key: "projets", label: "Projets", href: "/publication/projet" },
    { key: "offres", label: "Offres", href: "/publication/offre" },
    { key: "candidatures", label: "Candidatures", href: "/publication/candidatures" },
]

export type SocialKey = "x" | "youtube" | "facebook" | "linkedin";

export const socialLinks: readonly { key: SocialKey; label: string; href: string }[] = [
    { key: "x", label: "X", href: "https://x.com/ifedd_rdc" },
    { key: "youtube", label: "YouTube", href: "https://www.youtube.com/@Ifedd-rdc/featured" },
    { key: "facebook", label: "Facebook", href: "https://facebook.com" },
    { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/ifedd-rdc/" },
];

export const contact = {
    email: "ifeddrdc@gmail.com",
    phone: {
        label: "+243 846 520 000",
        tel: "+243846520000",
        whatsapp: "https://wa.me/243846520000",
    },
    addresses: [
        {
            city: "Goma",
            text: "N°36, rue Serufuki, ex avenue du Musée, quartier Himbi, commune de Goma, ville de Goma/RDC",
            mapUrl: "https://maps.app.goo.gl/AMEpxCCeLwdwhCHr6" as string | null,
        },
        {
            city: "Kolwezi",
            text: "N°03, avenue Mumba 1, quartier Dilungu, commune de Dilala, ville de Kolwezi",
            mapUrl: null as string | null,
        },
    ],
} as const;

export const OFFICE_TIME_ZONE = "Africa/Lubumbashi";

export interface OfficeShift {
    label: string;
    /** Jours concernés : 0 = dimanche … 6 = samedi. */
    days: readonly number[];
    /** Heures « HH:MM », ou `null` si le bureau est fermé ces jours-là. */
    open: string | null;
    close: string | null;
}

/** Source unique des horaires : alimente le footer ET l'indicateur « ouvert / fermé » du hero. */
export const officeSchedule: readonly OfficeShift[] = [
    { label: "Lundi – Jeudi", days: [1, 2, 3, 4], open: "08:30", close: "17:00" },
    { label: "Vendredi", days: [5], open: "08:30", close: "14:00" },
    { label: "Week-end", days: [0, 6], open: null, close: null },
];

export const openingHours: readonly { days: string; hours: string }[] = officeSchedule.map(
    (shift) => ({
        days: shift.label,
        hours: shift.open && shift.close ? `${formatHour(shift.open)} – ${formatHour(shift.close)}` : "Fermé",
    }),
);