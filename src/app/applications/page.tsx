import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { ApplicationShowcase } from "@/components/applications/application-showcase";
import { InstallSteps } from "@/components/applications/install-steps";
import { Reveal } from "@/components/home/reveal";
import { PageHeader } from "@/components/ui/page-header";
import { applications } from "@/config/applications";
import { contact } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
    title: "Applications",
    description:
        "Les applications mobiles de l’IFEDD : gestion financière des groupes communautaires et apprentissage.",
    path: "/applications",
});

export default function ApplicationsPage() {
    return (
        <>
            <PageHeader
                title="Applications"
                description="Des outils mobiles conçus par l’IFEDD pour accompagner les groupes communautaires."
            />

            <section aria-label="Nos applications" className="px-5 pb-24 sm:px-8 lg:px-12">
                <div className="mx-auto flex max-w-6xl flex-col gap-20 md:gap-28">
                    {applications.map((app, index) => (
                        <ApplicationShowcase key={app.slug} app={app} index={index} />
                    ))}
                </div>
            </section>

            <InstallSteps />

            <section className="px-5 py-20 text-center sm:px-8 md:py-28">
                <Reveal className="mx-auto max-w-xl">
                    <h2 className="text-balance text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">
                        Une question sur nos applications ?
                    </h2>
                    <p className="mt-4 text-lg text-slate-600">Écrivez-nous, nous vous répondrons avec plaisir.</p>
                    <a
                        href={`mailto:${contact.email}`}
                        className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 motion-reduce:transition-none"
                    >
                        <EnvelopeSimpleIcon size={20} weight="bold" aria-hidden="true" />
                        Nous écrire
                    </a>
                </Reveal>
            </section>
        </>
    );
}