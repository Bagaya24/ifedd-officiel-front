import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon, BriefcaseIcon, MapPinIcon } from "@phosphor-icons/react/dist/ssr";
import { PageHeader } from "@/components/ui/page-header";
import { getOffreBySlug } from "@/data/offres";
import { formatDate } from "@/lib/format";
import { sanitizeRichText } from "@/lib/sanitize";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;

interface OffrePageProps {
    readonly params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: OffrePageProps): Promise<Metadata> {
    const { slug } = await params;
    const offre = await getOffreBySlug(slug);
    if (!offre) return { title: "Offre introuvable", robots: { index: false } };
    return buildMetadata({
        title: offre.title,
        description: offre.description || undefined,
        path: `/offres/${offre.slug}`,
    });
}

const CONTRAT: Record<string, string> = {
    cdi: "CDI",
    cdd: "CDD",
    stage: "Stage",
    consultance: "Consultance",
    benevolat: "Bénévolat",
};

const ETAT_LABEL: Record<string, string> = {
    ouverte: "Ouverte",
    expiree: "Expirée",
    cloturee: "Clôturée",
};

const ETAT_CLASS: Record<string, string> = {
    ouverte: "border-emerald-600/25 bg-emerald-50 text-emerald-800",
    expiree: "border-amber-600/25 bg-amber-50 text-amber-800",
    cloturee: "border-slate-300 bg-slate-100 text-slate-600",
};

export default async function OffrePage({ params }: OffrePageProps) {
    const { slug } = await params;
    const offre = await getOffreBySlug(slug);
    if (!offre) notFound();

    const ouverte = offre.etat === "ouverte";

    const sections = [
        { title: "Missions", text: offre.missions },
        { title: "Profil recherché", text: offre.profil },
    ].filter((section) => section.text);

    return (
        <>
            <PageHeader title={offre.title}>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-2">
                        <BriefcaseIcon size={18} aria-hidden="true" />
                        {CONTRAT[offre.contractType] ?? offre.contractType}
                    </span>
                    {offre.location && (
                        <span className="inline-flex items-center gap-2">
                            <MapPinIcon size={18} aria-hidden="true" />
                            {offre.location}
                        </span>
                    )}
                    {offre.positions > 1 && <span>{offre.positions} postes</span>}
                    {offre.deadline && <span>Clôture : {formatDate(offre.deadline)}</span>}
                    <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-medium ${ETAT_CLASS[offre.etat] ?? "border-slate-300 bg-slate-100 text-slate-600"}`}>
                        {ETAT_LABEL[offre.etat] ?? offre.etat}
                    </span>
                </div>
            </PageHeader>

            <section className="px-5 pb-28 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-3xl">
                    <Link
                        href="/offres"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-navy-950 motion-reduce:transition-none"
                    >
                        <ArrowLeftIcon size={16} aria-hidden="true" />
                        Toutes les offres
                    </Link>

                    {ouverte ? (
                        <Link
                            href={`/offres/${offre.slug}/candidature`}
                            className="mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-sun pl-6 pr-2 text-base font-semibold text-navy-950 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                        >
                            Postuler
                            <span className="inline-flex size-9 items-center justify-center rounded-full bg-navy-950 text-sun">
                                <ArrowRightIcon size={18} weight="bold" aria-hidden="true" />
                            </span>
                        </Link>
                    ) : (
                        <p className="mt-8 inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">
                            Cette offre n’accepte plus de candidatures.
                        </p>
                    )}

                    {offre.description && (
                        <div
                            className="prose-ifedd mt-8"
                            dangerouslySetInnerHTML={{ __html: sanitizeRichText(offre.description) }}
                        />
                    )}

                    {sections.map((section) => (
                        <div key={section.title} className="mt-12">
                            <h2 className="text-2xl font-semibold tracking-tight text-navy-950">{section.title}</h2>
                            <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-700">{section.text}</p>
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
}