import { DownloadSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { Carousel } from "@/components/ui/carousel";
import { CoverImage } from "@/components/ui/cover-image";
import { fileUrl } from "@/lib/files";
import type { Rapport } from "@/types";
import { Reveal } from "./reveal";

/** Au-delà de ce nombre, la grille devient un carrousel. */
const MAX_WITHOUT_SCROLL = 4;

/** Largeur d'un élément du carrousel : 2 / 3 / 4 visibles selon l'écran (gap-5 = 1.25rem). */
const CAROUSEL_ITEM =
    "w-[calc((100%-1.25rem)/2)] shrink-0 snap-start sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]";

function RapportCard({ rapport, className }: { readonly rapport: Rapport; readonly className?: string }) {
    const file = fileUrl(rapport.fileName);

    const content = (
        <>
            <span className="relative block aspect-3/4 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5 transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-xl group-hover:shadow-navy-950/10 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                <CoverImage
                    src={fileUrl(rapport.coverImage)}
                    alt=""
                    sizes="(min-width: 1024px) 260px, 45vw"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-navy-900 backdrop-blur">
                    PDF
                </span>
            </span>
            <span className="mt-4 line-clamp-3 block text-base font-semibold leading-snug text-navy-950">
                {rapport.title}
            </span>
            {file && (
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
                    <DownloadSimpleIcon size={16} weight="bold" aria-hidden="true" />
                    <span className="link-underline">Télécharger</span>
                </span>
            )}
        </>
    );

    return (
        <li className={className}>
            {file ? (
                <a href={file} target="_blank" rel="noopener noreferrer" className="group block">
                    {content}
                    <span className="sr-only"> (PDF, s’ouvre dans un nouvel onglet)</span>
                </a>
            ) : (
                <div className="group block">{content}</div>
            )}
        </li>
    );
}

/** Rapports : grille jusqu'à 4, carrousel au-delà. Masquée s'il n'y a aucun rapport. */
export function RapportsSection({ rapports }: { readonly rapports: readonly Rapport[] }) {
    if (rapports.length === 0) return null;
    const scrolls = rapports.length > MAX_WITHOUT_SCROLL;

    return (
        <section
            id="rapports"
            aria-labelledby="rapports-title"
            className="scroll-mt-28 px-3 pb-6 sm:px-4 sm:pb-8"
        >
            <div className="mx-auto max-w-7xl rounded-4xl bg-brand-50 px-6 py-16 sm:px-10 md:rounded-[2.5rem] md:px-14 md:py-24">
                <Reveal className="max-w-2xl">
                    <h2
                        id="rapports-title"
                        className="text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-tight text-navy-950"
                    >
                        Nos rapports
                    </h2>
                    <p className="mt-4 text-lg text-slate-600">Les rapports publiés par l’IFEDD, à télécharger.</p>
                </Reveal>

                <Reveal className="mt-12 md:mt-16" delay={100}>
                    {scrolls ? (
                        <Carousel label="Rapports" indicator="progress" tone="light" listClassName="gap-5">
                            {rapports.map((rapport) => (
                                <RapportCard key={rapport.id} rapport={rapport} className={CAROUSEL_ITEM} />
                            ))}
                        </Carousel>
                    ) : (
                        <ul className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
                            {rapports.map((rapport) => (
                                <RapportCard key={rapport.id} rapport={rapport} />
                            ))}
                        </ul>
                    )}
                </Reveal>
            </div>
        </section>
    );
}