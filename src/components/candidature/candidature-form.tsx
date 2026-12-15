"use client";

import { useRef, useState, type SubmitEvent } from "react";
import {
    CheckCircleIcon,
    PaperclipIcon,
    TrashIcon,
    WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { browserApi } from "@/api/browser";
import { getErrorMessage } from "@/lib/api/errors";
import { publicEnv } from "@/lib/env";
import { candidatureFormSchema } from "@/schemas/candidature";
import type { Offre } from "@/types";
import { TurnstileWidget, type TurnstileHandle } from "./turnstile";

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

const MAX_AUTRES = 5;

type Status = { kind: "success" | "error"; text: string } | null;

export function CandidatureForm({ offre }: { readonly offre: Offre }) {
    const [nomComplet, setNomComplet] = useState("");
    const [email, setEmail] = useState("");
    const [telephone, setTelephone] = useState("");
    const [message, setMessage] = useState("");
    const [consentement, setConsentement] = useState(false);
    const [cv, setCv] = useState<File | null>(null);
    const [lettre, setLettre] = useState<File | null>(null);
    const [autres, setAutres] = useState<File[]>([]);
    const [champPiege, setChampPiege] = useState("");
    const [token, setToken] = useState<string | null>(null);
    const [turnstileState, setTurnstileState] = useState<"idle" | "valid" | "expired" | "error">("idle");
    const [pending, setPending] = useState(false);
    const [status, setStatus] = useState<Status>(null);
    const [reference, setReference] = useState<string | null>(null);

    const autresRef = useRef<HTMLInputElement>(null);
    const turnstileRequired = Boolean(publicEnv.turnstileSiteKey);
    const turnstileRef = useRef<TurnstileHandle>(null);

    function onAutresChange(files: FileList | null) {
        if (!files) return;
        setAutres((prev) => [...prev, ...Array.from(files)].slice(0, MAX_AUTRES));
        if (autresRef.current) autresRef.current.value = "";
    }
    function handleToken(value: string) {
        setToken(value);
        setTurnstileState("valid");
    }

    function handleExpired() {
        setToken(null);
        setTurnstileState("expired");
    }

    function handleTurnstileError() {
        setToken(null);
        setTurnstileState("error");
    }

    async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus(null);
        setReference(null);

        const parsed = candidatureFormSchema.safeParse({
            nom_complet: nomComplet,
            email,
            telephone,
            message: message || undefined,
            consentement,
            cv,
            lettre_motivation: lettre ?? undefined,
            autres_documents: autres.length > 0 ? autres : undefined,
        });

        if (!parsed.success) {
            setStatus({ kind: "error", text: parsed.error.issues[0]?.message ?? "Formulaire invalide." });
            return;
        }

        if (offre.lettreRequise && !parsed.data.lettre_motivation) {
            setStatus({ kind: "error", text: "La lettre de motivation est obligatoire pour cette offre." });
            return;
        }

        if (turnstileRequired && !token) {
            setStatus({
                kind: "error",
                text: turnstileState === "expired" ?
                    "Veuillez valider le contrôle anti-robot."
                    : "veuillez valier le contrôle anti-robot.",
            });
            return;
        }

        const formData = new FormData();
        formData.append("nom_complet", parsed.data.nom_complet);
        formData.append("email", parsed.data.email);
        formData.append("telephone", parsed.data.telephone);
        if (parsed.data.message) formData.append("message", parsed.data.message);
        formData.append("consentement", "true");
        formData.append("cv", parsed.data.cv);
        if (parsed.data.lettre_motivation) formData.append("lettre_motivation", parsed.data.lettre_motivation);
        for (const file of parsed.data.autres_documents ?? []) formData.append("autres_documents", file);
        formData.append("champ_piege", champPiege); // vide pour un humain

        setPending(true);
        try {
            const result = await browserApi.candidature.submit(offre.slug, formData, token ?? undefined);
            setReference(result.reference);
            setStatus({ kind: "success", text: result.message });
        } catch (error) {
            setStatus({ kind: "error", text: getErrorMessage(error) });
        } finally {
            setPending(false);
        }
    }

    if (reference) {
        return (
            <div className="mt-8 rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircleIcon size={28} weight="duotone" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-2xl font-semibold tracking-tight text-navy-950">Candidature envoyée</h2>
                <p className="mt-3 text-slate-600">
                    Votre numéro de candidature : <span className="font-semibold text-navy-950">{reference}</span>.
                    Conservez-le pour tout échange à ce sujet.
                </p>
            </div>
        );
    }

    return (
        <form onSubmit={onSubmit} noValidate className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="grid gap-6">
                <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                        <label htmlFor="nom" className="text-sm font-medium text-navy-950">Nom complet</label>
                        <input id="nom" type="text" value={nomComplet} onChange={(e) => setNomComplet(e.target.value)} autoComplete="name" className={`${fieldClass} mt-2 h-12`} />
                    </div>
                    <div>
                        <label htmlFor="email" className="text-sm font-medium text-navy-950">E-mail</label>
                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={`${fieldClass} mt-2 h-12`} />
                    </div>
                </div>

                <div>
                    <label htmlFor="telephone" className="text-sm font-medium text-navy-950">Téléphone</label>
                    <input id="telephone" type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} autoComplete="tel" placeholder="+243 …" className={`${fieldClass} mt-2 h-12`} />
                </div>

                <div>
                    <label htmlFor="message" className="text-sm font-medium text-navy-950">Message (optionnel)</label>
                    <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={1000} placeholder="Présentez-vous en quelques mots…" className={`${fieldClass} mt-2 resize-y py-3`} />
                </div>

                <div>
                    <span className="text-sm font-medium text-navy-950">CV (PDF ou DOCX) *</span>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                            <PaperclipIcon size={16} aria-hidden="true" className="mr-2" />
                            Choisir le CV
                            <input type="file" accept=".pdf,.docx" className="sr-only" onChange={(e) => setCv(e.target.files?.[0] ?? null)} />
                        </label>
                        {cv && <span className="text-sm text-slate-600">{cv.name}</span>}
                    </div>
                </div>

                <div>
                    <span className="text-sm font-medium text-navy-950">
                        Lettre de motivation (PDF ou DOCX) {offre.lettreRequise ? "*" : "(optionnel)"}
                    </span>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                            <PaperclipIcon size={16} aria-hidden="true" className="mr-2" />
                            Choisir la lettre
                            <input type="file" accept=".pdf,.docx" className="sr-only" onChange={(e) => setLettre(e.target.files?.[0] ?? null)} />
                        </label>
                        {lettre && <span className="text-sm text-slate-600">{lettre.name}</span>}
                    </div>
                </div>

                {offre.autresDocumentsAutorises && (
                    <div>
                        <span className="text-sm font-medium text-navy-950">Autres documents (optionnel, 5 max)</span>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                            <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                                <PaperclipIcon size={16} aria-hidden="true" className="mr-2" />
                                Ajouter
                                <input ref={autresRef} type="file" accept=".pdf,.docx,.jpg,.jpeg,.png" multiple className="sr-only" onChange={(e) => onAutresChange(e.target.files)} />
                            </label>
                        </div>
                        {autres.length > 0 && (
                            <ul className="mt-3 flex flex-col gap-2">
                                {autres.map((file, index) => (
                                    <li key={`${file.name}-${index}`} className="flex items-center gap-2 text-sm text-slate-600">
                                        <span className="truncate">{file.name}</span>
                                        <button type="button" onClick={() => setAutres((prev) => prev.filter((_, i) => i !== index))} className="inline-flex size-7 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600 motion-reduce:transition-none" aria-label="Retirer">
                                            <TrashIcon size={14} aria-hidden="true" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                <label className="flex items-start gap-3 text-sm text-slate-700">
                    <input type="checkbox" checked={consentement} onChange={(e) => setConsentement(e.target.checked)} className="mt-0.5 size-4" />
                    <span>J’accepte que mes données soient traitées pour l’étude de ma candidature, conformément à la politique de confidentialité.</span>
                </label>

                {turnstileRequired && (
                    <div>
                        <TurnstileWidget
                            ref={turnstileRef}
                            onToken={handleToken}
                            onExpired={handleExpired}
                            onError={handleTurnstileError}
                        />
                        {turnstileState === "expired" && (
                            <p className="mt-2 flex items-center gap-2 text-sm font-medium text-amber-700">
                                <WarningCircleIcon size={16} aria-hidden="true" />
                                La vérification a expiré.
                                <button
                                    type="button"
                                    onClick={() => turnstileRef.current?.reset()}
                                    className="font-semibold underline underline-offset-4 hover:text-amber-900"
                                >
                                    Revalider
                                </button>
                            </p>
                        )}
                        {turnstileState === "error" && (
                            <p className="mt-2 text-sm font-medium text-rose-600">
                                Le contrôle anti-robot est indisponible. Réessayez.
                            </p>
                        )}
                    </div>
                )}

                {/* Champ piège anti-robot : invisible pour les humains */}
                <input
                    type="text"
                    name="champ_piege"
                    value={champPiege}
                    onChange={(e) => setChampPiege(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] top-auto h-0 w-0 overflow-hidden"
                />

                {status && (
                    <p role="status" className={`flex items-center gap-2 text-sm font-medium ${status.kind === "error" ? "text-rose-600" : "text-emerald-700"}`}>
                        {status.kind === "error" ? <WarningCircleIcon size={18} aria-hidden="true" /> : <CheckCircleIcon size={18} aria-hidden="true" />}
                        {status.text}
                    </p>
                )}
            </div>

            <div className="mt-8">
                <button type="submit" disabled={pending} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none sm:w-auto">
                    {pending ? "Envoi…" : "Envoyer ma candidature"}
                </button>
            </div>
        </form>
    );
}