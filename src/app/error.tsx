"use client";

import Link from "next/link";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect } from "react";
import { routes } from "@/lib/route";

/** Page d'erreur : s'affiche dans la mise en page (header et footer restent visibles). */
export default function ErrorPage({ error, reset }: { readonly error: Error & { readonly digest?: string }; readonly reset: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <section className="px-5 py-28 text-center sm:px-8 md:py-40">
            <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <WarningCircleIcon size={32} weight="duotone" aria-hidden="true" />
            </span>
            <h1 className="mt-6 text-balance text-3xl font-semibold tracking-tight text-navy-950 md:text-5xl">
                Un problème est survenu
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">
                Impossible de charger cette page pour le moment. Veuillez réessayer dans un instant.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <button
                    type="button"
                    onClick={reset}
                    className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 motion-reduce:transition-none"
                >
                    Réessayer
                </button>
                <Link
                    href={routes.home}
                    className="inline-flex h-12 items-center rounded-full border border-navy-900/20 px-7 text-base font-semibold text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none"
                >
                    Retour à l’accueil
                </Link>
            </div>
        </section>
    );
}