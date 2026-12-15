"use client";

import { useState, type SubmitEvent } from "react";
import { browserApi } from "@/api/browser";
import { cn } from "@/lib/cn";
import { newsletterSubscribeSchema } from "@/schemas/newsletter";

/** Formulaire d'abonnement. `dark` pour le footer navy ; `light` (défaut) pour fond clair. */
export function SubscribeForm({ tone = "light" }: { readonly tone?: "light" | "dark" }) {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<{ kind: "idle" | "error" | "success"; message: string }>({
        kind: "idle",
        message: "",
    });
    const [pending, setPending] = useState(false);

    async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const parsed = newsletterSubscribeSchema.safeParse({ email });
        if (!parsed.success) {
            setStatus({ kind: "error", message: parsed.error.issues[0]?.message ?? "Adresse invalide" });
            return;
        }
        setPending(true);
        setStatus({ kind: "idle", message: "" });
        try {
            await browserApi.newsletter.subscribe(parsed.data);
            setStatus({ kind: "success", message: "Si cette adresse est éligible, un e-mail de confirmation vient d'être envoyé." });
            setEmail("");
        } catch {
            setStatus({ kind: "error", message: "Une erreur est survenue. Veuillez réessayer." });
        } finally {
            setPending(false);
        }
    }

    return (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 sm:flex-row">
                <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Votre e-mail"
                    aria-label="Votre e-mail"
                    className={cn(
                        "h-12 w-full min-w-0 rounded-full border px-5 text-base outline-none transition focus:ring-4 motion-reduce:transition-none sm:flex-1",
                        tone === "dark"
                            ? "border-white/15 bg-white/10 text-white placeholder:text-white/50 focus:border-sun focus:ring-sun/15"
                            : "border-slate-200 bg-white text-navy-950 placeholder:text-slate-400 focus:border-brand-500 focus:ring-brand-500/15",
                    )}
                />
                <button
                    type="submit"
                    disabled={pending}
                    className={cn(
                        "inline-flex h-12 w-full shrink-0 items-center justify-center rounded-full px-6 text-base font-semibold transition-colors disabled:opacity-60 motion-reduce:transition-none sm:w-auto",
                        tone === "dark"
                            ? "bg-sun text-navy-950 hover:bg-sun/90"
                            : "bg-navy-950 text-white hover:bg-brand-700",
                    )}
                >
                    {pending ? "Envoi…" : "S'abonner"}
                </button>
            </div>
            {status.message && (
                <p
                role="status"
                    className={cn(
                        "text-sm",
                        tone === "dark"
                            ? status.kind === "error" ? "text-rose-300" : "text-emerald-300"
                            : status.kind === "error" ? "text-rose-600" : "text-emerald-700",
                    )}
                >
                    {status.message}
                </p>
            )}
        </form>
    );
}