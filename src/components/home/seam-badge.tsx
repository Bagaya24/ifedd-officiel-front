/** Les 5 branches de l'astérisque du logo (angles en degrés). */
const ARMS = [0, 72, 144, 216, 288] as const;

/**
 * Badge rotatif posé sur la couture entre le hero et la feuille blanche :
 * texte circulaire + astérisque du logo. Sert aussi d'indicateur de défilement.
 * Le parent doit être `relative`.
 */
export function SeamBadge() {
    return (
        <a
            href="#a-propos"
            aria-label="Découvrir l’IFEDD : aller à la section À propos"
            className="absolute -top-14 right-6 z-20 block size-28 rounded-full shadow-xl shadow-navy-950/25 transition-transform hover:scale-105 motion-reduce:transition-none sm:right-12 lg:right-24"
        >
            <svg viewBox="0 0 120 120" aria-hidden="true" className="badge-spin size-full">
                <circle cx="60" cy="60" r="60" className="fill-sun" />
                <defs>
                    <path id="badge-circle" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0" />
                </defs>
                <text className="fill-navy-950 text-[8.5px] font-semibold uppercase">
                    <textPath href="#badge-circle" textLength="266" lengthAdjust="spacing">
                        Femmes entrepreneurs • Développement durable •
                    </textPath>
                </text>
                <g className="fill-navy-950" transform="translate(60 60)">
                    {ARMS.map((angle) => (
                        <rect key={angle} x="-3.2" y="-19" width="6.4" height="19" rx="3.2" transform={`rotate(${angle})`} />
                    ))}
                </g>
            </svg>
        </a>
    );
}