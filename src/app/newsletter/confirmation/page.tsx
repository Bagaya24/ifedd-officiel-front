import type { Metadata } from "next";
import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { serverApi } from "@/api/server";

export const metadata: Metadata = { title: "Confirmation d'inscription", robots: { index: false, follow: false } };

interface PageProps {
    readonly searchParams: Promise<{ token?: string }>;
}

export default async function ConfirmationPage({ searchParams }: PageProps) {
    const { token } = await searchParams;
    let ok = false;
    if (token) {
        try {
            await serverApi.newsletter.confirm(token);
            ok = true;
        } catch {
            ok = false;
        }
    }

    return (
        <section className="px-5 py-28 text-center sm:px-8 md:py-40">
            <span className={`mx-auto inline-flex size-16 items-center justify-center rounded-full ${ok ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                {ok ? <CheckCircleIcon size={32} weight="duotone" aria-hidden="true" /> : <WarningCircleIcon size={32} weight="duotone" aria-hidden="true" />}
            </span>
            <h1 className="mt-6 text-balance text-3xl font-semibold tracking-tight text-navy-950 md:text-5xl">
                {ok ? "Inscription confirmée" : "Lien invalide ou expiré"}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">
                {ok
                    ? "Merci, votre abonnement à la newsletter IFEDD est actif."
                    : "Ce lien de confirmation n'est plus valable. Refaites une demande d'inscription."}
            </p>
        </section>
    );
}