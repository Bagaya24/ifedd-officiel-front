import Link from "next/link";
import { BriefcaseIcon, MapPinIcon } from "@phosphor-icons/react/dist/ssr";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getOffres } from "@/data/offres";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import type { Offre } from "@/types";

export const metadata = buildMetadata({
    title: "Offres d'emploi",
    description: "Rejoignez les équipes de l’IFEDD : postes, stages et missions.",
    path: "/offres",
});

const CONTRAT: Record<string, string> = {
    cdi: "CDI", cdd: "CDD", stage: "Stage", consultance: "Consultance", benevolat: "Bénévolat",
};

function OffreCard({ offre }: { readonly offre: Offre }) {
    const ouverte = offre.etat === "ouverte";
    return (
        <Link href={`/offres/${offre.slug}`} className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 transition-[border-color,box-shadow] hover:border-navy-950/20 hover:shadow-lg hover:shadow-navy-950/5 motion-reduce:transition-none">
            <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
                    <BriefcaseIcon size={16} weight="duotone" aria-hidden="true" />
                    {CONTRAT[offre.contractType] ?? offre.contractType}
                </span>
                <span className={`text-sm font-medium ${ouverte ? "text-emerald-700" : "text-slate-500"}`}>
                    {ouverte ? "Ouverte" : "Clôturée"}
                </span>
            </div>

            <h3 className="mt-4 text-balance text-xl font-semibold leading-snug text-navy-950">
                <span className="link-underline">{offre.title}</span>
            </h3>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                {offre.location && (
                    <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon size={16} aria-hidden="true" />{offre.location}
                    </span>
                )}
                {offre.deadline && <span>Clôture : {formatDate(offre.deadline)}</span>}
            </div>
        </Link>
    );
}

export default async function OffresPage() {
    const offres = await getOffres();

    return (
        <>
            <PageHeader title="Offres d'emploi" description="Rejoignez les équipes de l’IFEDD.">
                {offres.length > 0 && (
                    <p className="text-sm text-slate-600">
                        {offres.length} {offres.length > 1 ? "offres" : "offre"}
                    </p>
                )}
            </PageHeader>

            <section className="px-5 pb-28 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-6xl">
                    {offres.length === 0 ? (
                        <EmptyState
                            icon={<BriefcaseIcon size={30} weight="duotone" aria-hidden="true" />}
                            title="Aucune offre pour l’instant"
                            description="Les prochaines offres seront publiées ici."
                        />
                    ) : (
                        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {offres.map((offre) => (
                                <li key={offre.id}><OffreCard offre={offre} /></li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </>
    );
}