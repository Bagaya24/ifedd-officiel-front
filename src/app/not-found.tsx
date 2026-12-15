import Link from "next/link";
import { AsteriskIcon } from "@phosphor-icons/react/dist/ssr";
import { routes } from "@/lib/route";

export default function NotFound() {
    return (
        <section className="relative overflow-hidden px-5 py-28 text-center sm:px-8 md:py-40">
            <p
                aria-hidden="true"
                className="select-none text-[clamp(7rem,26vw,18rem)] font-bold leading-none tracking-tighter text-navy-950/[0.07]"
            >
                404
            </p>
            <div className="relative -mt-10 md:-mt-20">
                <AsteriskIcon aria-hidden="true" weight="bold" size={56} className="mx-auto text-sun" />
                <h1 className="mt-6 text-balance text-3xl font-semibold tracking-tight text-navy-950 md:text-5xl">
                    Cette page est introuvable
                </h1>
                <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">
                    Le lien est peut-être erroné, ou la page a été déplacée.
                </p>
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        href={routes.home}
                        className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 motion-reduce:transition-none"
                    >
                        Retour à l’accueil
                    </Link>
                    <Link
                        href={routes.articles}
                        className="inline-flex h-12 items-center rounded-full border border-navy-900/20 px-7 text-base font-semibold text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none"
                    >
                        Voir les articles
                    </Link>
                </div>
            </div>
        </section>
    );
}