"use client";

import { useState, type SubmitEvent } from "react";
import { CheckCircleIcon, PlusIcon, TrashIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { useCreatePartenaire, useDeletePartenaire, usePartenaires } from "@/hooks/use-partenaires";
import { usePagination } from "@/hooks/use-pagination";
import { getErrorMessage } from "@/lib/api/errors";
import { fileUrl } from "@/lib/files";
import { partenaireCreateSchema } from "@/schemas/forms";
import type { Partenaire } from "@/types";

const PER_PAGE = 9;

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

type Status = { kind: "success" | "error"; text: string } | null;

export function PartenairesAdmin() {
    const { data: partenaires, isLoading } = usePartenaires();
    const create = useCreatePartenaire();
    const remove = useDeletePartenaire();

    const [name, setName] = useState("");
    const [logo, setLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [status, setStatus] = useState<Status>(null);

    const page = usePagination(partenaires ?? [], PER_PAGE);

    function reset() {
        setName("");
        setLogo(null);
        setLogoPreview(null);
    }

    function onLogoChange(file: File | undefined) {
        if (!file) return;
        setLogo(file);
        setLogoPreview(URL.createObjectURL(file));
    }

    function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus(null);
        const parsed = partenaireCreateSchema.safeParse({ name, logo });
        if (!parsed.success) {
            setStatus({ kind: "error", text: parsed.error.issues[0]?.message ?? "Formulaire invalide." });
            return;
        }
        create.mutate(parsed.data, {
            onSuccess: () => {
                setStatus({ kind: "success", text: "Partenaire ajouté avec succès." });
                reset();
            },
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    function onDelete(partenaire: Partenaire) {
        if (!window.confirm(`Supprimer le partenaire « ${partenaire.name} » ?`)) return;
        remove.mutate(partenaire.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Partenaire supprimé." }),
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    return (
        <div className="px-5 pb-24 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Publier un partenaire</h1>
                <p className="mt-2 text-slate-600">Ajoutez un logo partenaire.</p>

                {status && (
                    <div role="status" className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${status.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
                        {status.kind === "success" ? <CheckCircleIcon size={20} weight="duotone" aria-hidden="true" /> : <WarningCircleIcon size={20} weight="duotone" aria-hidden="true" />}
                        <span>{status.text}</span>
                    </div>
                )}

                <form onSubmit={onSubmit} noValidate className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="grid gap-6">
                        <div>
                            <label htmlFor="partenaire-name" className="text-sm font-medium text-navy-950">Nom</label>
                            <input id="partenaire-name" type="text" value={name} onChange={(event) => setName(event.target.value)} maxLength={250} placeholder="Nom du partenaire…" className={`${fieldClass} mt-2 h-12`} />
                        </div>

                        <div>
                            <span className="text-sm font-medium text-navy-950">Logo</span>
                            <div className="mt-2 flex flex-wrap items-center gap-4">
                                <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                                    <PlusIcon size={16} weight="bold" aria-hidden="true" className="mr-2" />
                                    Choisir un logo
                                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => onLogoChange(event.target.files?.[0])} />
                                </label>
                                {logoPreview && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={logoPreview} alt="Aperçu" className="h-16 w-24 rounded-xl border border-slate-200 bg-white object-contain p-1" />
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button type="submit" disabled={create.isPending} className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none">
                            {create.isPending ? "Ajout en cours…" : "Ajouter le partenaire"}
                        </button>
                    </div>
                </form>

                <section className="mt-16">
                    <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Partenaires publiés</h2>

                    {isLoading ? (
                        <p className="mt-4 text-slate-600">Chargement…</p>
                    ) : partenaires && partenaires.length === 0 ? (
                        <p className="mt-4 text-slate-600">Aucun partenaire pour l’instant.</p>
                    ) : (
                        <>
                            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {page.items.map((partenaire) => {
                                    const src = fileUrl(partenaire.logo);
                                    return (
                                        <li key={partenaire.id} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                                            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-50 p-1">
                                                {src && (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={src} alt="" className="max-h-full max-w-full object-contain" />
                                                )}
                                            </div>
                                            <span className="min-w-0 flex-1 truncate font-medium text-navy-950">{partenaire.name}</span>
                                            <button type="button" onClick={() => onDelete(partenaire)} disabled={remove.isPending} className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-rose-600 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-60 motion-reduce:transition-none" aria-label={`Supprimer « ${partenaire.name} »`}>
                                                <TrashIcon size={16} aria-hidden="true" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>

                            {page.totalPages > 1 && (
                                <div className="mt-6 flex items-center justify-between">
                                    <button type="button" onClick={page.previous} disabled={!page.hasPrevious} className="inline-flex h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-navy-950 transition-colors hover:border-navy-950 disabled:opacity-40 motion-reduce:transition-none">Précédent</button>
                                    <span className="text-sm text-slate-600">Page {page.page} sur {page.totalPages}</span>
                                    <button type="button" onClick={page.next} disabled={!page.hasNext} className="inline-flex h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-navy-950 transition-colors hover:border-navy-950 disabled:opacity-40 motion-reduce:transition-none">Suivant</button>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}