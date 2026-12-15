"use client";

import { useState } from "react";
import { browserApi } from "@/api/browser";

export function UnsubscribeButton({ token, email }: { readonly token: string; readonly email: string }) {
    const [done, setDone] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function unsubscribe() {
        setPending(true);
        setError(null);
        try {
            await browserApi.newsletter.unsubscribe(token);
            setDone(true);
        } catch {
            setError("Une erreur est survenue. Veuillez réessayer.");
        } finally {
            setPending(false);
        }
    }

    if (done) {
        return (
            <>
                <h1 className="text-balance text-3xl font-semibold tracking-tight text-navy-950 md:text-5xl">Vous êtes désabonné</h1>
                <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">
                    {email} ne recevra plus la newsletter IFEDD.
                </p>
            </>
        );
    }

    return (
        <>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-navy-950 md:text-5xl">Se désabonner</h1>
            <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">
                Confirmez-vous le désabonnement de <span className="font-semibold text-navy-950">{email}</span> ?
            </p>
            <button
                type="button"
                onClick={unsubscribe}
                disabled={pending}
                className="mt-8 inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none"
            >
                {pending ? "Désabonnement…" : "Oui, me désabonner"}
            </button>
            {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}
        </>
    );
}