import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { CandidatureForm } from "@/components/candidature/candidature-form";
import { getOffreBySlug } from "@/data/offres";

export const metadata: Metadata = { title: "Candidature", robots: { index: false, follow: false } };

interface CandidaturePageProps {
    readonly params: Promise<{ slug: string }>;
}

export default async function CandidaturePage({ params }: CandidaturePageProps) {
    const { slug } = await params;
    const offre = await getOffreBySlug(slug);
    if (!offre) notFound();

    return (
        <section className="px-5 pb-28 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-2xl">
                <Link href={`/offres/${offre.slug}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-navy-950 motion-reduce:transition-none">
                    <ArrowLeftIcon size={16} aria-hidden="true" />
                    Retour à l’offre
                </Link>

                <h1 className="mt-6 text-3xl font-semibold tracking-tight text-navy-950">Candidater</h1>
                <p className="mt-2 text-slate-600">
                    Poste : <span className="font-semibold text-navy-950">{offre.title}</span>
                </p>

                {offre.etat === "ouverte" ? (
                    <CandidatureForm offre={offre} />
                ) : (
                    <p className="mt-8 rounded-3xl border border-slate-200 p-6 text-slate-600">
                        Cette offre n’accepte plus de candidatures.
                    </p>
                )}
            </div>
        </section>
    );
}