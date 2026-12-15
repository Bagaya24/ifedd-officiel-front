import { fileUrl } from "@/lib/files";
import type { Partenaire } from "@/types";
import { PartnersMarquee, type PartnerLogo } from "./partners-marquee";
import { Reveal } from "./reveal";

/** Nos partenaires : bande de logos sur toute la largeur. Masquée s'il n'y a aucun logo. */
export function PartnersSection({ partenaires }: { readonly partenaires: readonly Partenaire[] }) {
    const logos: PartnerLogo[] = partenaires.flatMap((partenaire) => {
        const src = fileUrl(partenaire.logo);
        return src ? [{ id: partenaire.id, name: partenaire.name, src }] : [];
    });
    if (logos.length === 0) return null;

    return (
        <section id="partenaires" aria-labelledby="partners-title" className="scroll-mt-28 overflow-hidden py-20 md:py-28">
            <Reveal className="mx-auto max-w-2xl px-5 text-center">
                <h2
                    id="partners-title"
                    className="text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-tight text-navy-950"
                >
                    Nos partenaires
                </h2>
                <p className="mt-4 text-lg text-slate-600">Les organisations qui nous accompagnent dans nos actions.</p>
            </Reveal>

            <div className="mt-12 md:mt-16">
                <PartnersMarquee partners={logos} />
            </div>
        </section>
    );
}