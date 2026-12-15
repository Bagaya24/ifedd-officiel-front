import type { Metadata } from "next";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { serverApi } from "@/api/server";
import { UnsubscribeButton } from "@/components/newsletter/unsubscribe-button";

export const metadata: Metadata = { title: "Désabonnement", robots: { index: false, follow: false } };

interface PageProps {
    readonly searchParams: Promise<{ token?: string }>;
}

export default async function DesabonnementPage({ searchParams }: PageProps) {
    const { token } = await searchParams;
    let email: string | null = null;
    if (token) {
        try {
            email = (await serverApi.newsletter.unsubscribeInfo(token)).email;
        } catch {
            email = null;
        }
    }

    if (!token || !email) {
        return (
            <section className="px-5 py-28 text-center sm:px-8 md:py-40">
                <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                    <WarningCircleIcon size={32} weight="duotone" aria-hidden="true" />
                </span>
                <h1 className="mt-6 text-3xl font-semibold tracking-tight text-navy-950 md:text-5xl">Lien invalide</h1>
                <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">Ce lien de désabonnement n’est pas valable.</p>
            </section>
        );
    }

    return (
        <section className="px-5 py-28 text-center sm:px-8 md:py-40">
            <UnsubscribeButton token={token} email={email} />
        </section>
    );
}