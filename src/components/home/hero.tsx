import { DownloadSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { OfficeStatus } from "./office-status";

/** Fichiers du dossier `public/`. */
const HERO_IMAGE = "/images/bg_hero.jpg";
const BROCHURE_URL = "/documents/IFEDD_Depliant_version_2.pdf";
const BROCHURE_FILENAME = "IFEDD-brochure.pdf";

/** Titre en trois lignes ; chacune émerge de la photo avec un léger décalage. */
const TITLE_LINES = [
    { text: "Initiative des Femmes", className: "" },
    { text: "Entrepreneurs pour le", className: "" },
    { text: "Développement Durable", className: "text-sun" },
] as const;

/**
 * Hero plein écran : photo, voile sombre plus dense à gauche (zone du texte), titre net.
 * Le hero est `sticky` : la feuille blanche de la page passe par-dessus au défilement.
 */
export function Hero() {
    return (
        <section
            aria-labelledby="hero-title"
            className="sticky top-0 isolate -mt-(--header-h) min-h-svh overflow-hidden bg-navy-950"
        >
            <link rel="preload" as="image" href={HERO_IMAGE} fetchPriority="high" />

            {/* Photo : se pose doucement (zoom arrière une seule fois) */}
            <div
                aria-hidden="true"
                className="hero-photo absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${HERO_IMAGE})` }}
            />
            {/* Voiles : plus denses en bas et à gauche, là où se trouve le texte */}
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/55 to-navy-950/30"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-r from-navy-950/70 via-navy-950/25 to-transparent"
            />

            <div className="relative flex min-h-svh flex-col justify-end px-5 pb-32 pt-[calc(var(--header-h)+4rem)] sm:px-8 lg:px-12">
                <div className="mx-auto w-full max-w-6xl">
                    <h1
                        id="hero-title"
                        className="max-w-5xl text-[clamp(2.4rem,6.3vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-white [text-shadow:0_2px_28px_rgb(2_29_58/0.5)]"
                    >
                        {TITLE_LINES.map((line, index) => (
                            // Le masque (overflow-hidden) laisse la ligne « sortir » de la photo ;
                            // le padding négatif évite de rogner accents et jambages.
                            <span key={line.text} className="my-[-0.08em] block overflow-hidden py-[0.08em]">
                                <span
                                    className={`hero-line block text-balance ${line.className}`}
                                    style={{ "--i": index } as CSSProperties}
                                >
                                    {line.text}
                                </span>
                            </span>
                        ))}
                        <span className="sr-only"> (IFEDD)</span>
                    </h1>

                    <p
                        className="hero-fade mt-6 max-w-xl text-base leading-relaxed text-white/90 md:text-lg"
                        style={{ "--d": "0.85s" } as CSSProperties}
                    >
                        ONG de droit congolais créée en 2016 à Goma, engagée pour l’action humanitaire et le
                        développement durable.
                    </p>

                    <div
                        className="hero-fade mt-8 flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                        style={{ "--d": "1s" } as CSSProperties}
                    >
                        <div className="flex flex-wrap items-center gap-3">
                            <a
                                href={BROCHURE_URL}
                                download={BROCHURE_FILENAME}
                                className="inline-flex h-12 items-center gap-3 rounded-full bg-sun pl-6 pr-1.5 text-base font-semibold text-navy-950 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                            >
                                Télécharger la brochure
                                {/* <span className="sr-only"> (PDF)</span> */}
                                <span className="inline-flex size-9 items-center justify-center rounded-full bg-navy-950 text-sun">
                                    <DownloadSimpleIcon size={18} weight="bold" aria-hidden="true" />
                                </span>
                            </a>
                            <a
                                href="#a-propos"
                                className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 text-base font-semibold text-white transition-colors hover:bg-white/10"
                            >
                                Découvrir l’IFEDD
                            </a>
                        </div>
                        <OfficeStatus />
                    </div>
                </div>
            </div>
        </section>
    );
}