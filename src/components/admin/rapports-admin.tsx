"use client";

import { useState, type SubmitEvent} from "react";
import { CheckCircleIcon, FilePdfIcon, PlusIcon, TrashIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { useCreateRapport, useDeleteRapport, useRapports } from "@/hooks/use-rapports";
import { usePagination } from "@/hooks/use-pagination";
import { getErrorMessage } from "@/lib/api/errors";
import { fileUrl } from "@/lib/files";
import { rapportCreateSchema } from "@/schemas/forms";
import type { Rapport } from "@/types";

const PER_PAGE = 10;

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

type Status = { kind: "success" | "error"; text: string } | null;

export function RapportsAdmin() {
    const { data: rapports, isLoading } = useRapports();
    const create = useCreateRapport();
    const remove = useDeleteRapport();

    const [title, setTitle] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [document, setDocument] = useState<File | null>(null);
    const [date, setDate] = useState("");
    const [status, setStatus] = useState<Status>(null);

    const page = usePagination(rapports ?? [], PER_PAGE);

    function reset() {
        setTitle("");
        setImage(null);
        setImagePreview(null);
        setDocument(null);
        setDate("");
    }

    function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus(null);
        const parsed = rapportCreateSchema.safeParse({ title, image, document, date: date || undefined });
        if (!parsed.success) {
            setStatus({ kind: "error", text: parsed.error.issues[0]?.message ?? "Formulaire invalide." });
            return;
        }
        create.mutate(parsed.data, {
            onSuccess: () => {
                setStatus({ kind: "success", text: "Rapport publié avec succès." });
                reset();
            },
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    function onDelete(rapport: Rapport) {
        if (!window.confirm(`Supprimer le rapport « ${rapport.title} » ?`)) return;
        remove.mutate(rapport.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Rapport supprimé." }),
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    return (
        <div className="px-5 pb-24 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Publier un rapport</h1>
                <p className="mt-2 text-slate-600">Ajoutez un rapport (couverture + PDF).</p>

                {status && (
                    <div role="status" className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${status.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
                        {status.kind === "success" ? <CheckCircleIcon size={20} weight="duotone" aria-hidden="true" /> : <WarningCircleIcon size={20} weight="duotone" aria-hidden="true" />}
                        <span>{status.text}</span>
                    </div>
                )}

                <form onSubmit={onSubmit} noValidate className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="grid gap-6">
                        <div>
                            <label htmlFor="rapport-title" className="text-sm font-medium text-navy-950">Titre</label>
                            <input id="rapport-title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={250} placeholder="Titre du rapport…" className={`${fieldClass} mt-2 h-12`} />
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <div>
                                <span className="text-sm font-medium text-navy-950">Couverture (image)</span>
                                <div className="mt-2 flex flex-wrap items-center gap-3">
                                    <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                                        <PlusIcon size={16} weight="bold" aria-hidden="true" className="mr-2" />
                                        Couverture
                                        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => {
                                            const file = event.target.files?.[0];
                                            if (file) { setImage(file); setImagePreview(URL.createObjectURL(file)); }
                                        }} />
                                    </label>
                                    {imagePreview && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={imagePreview} alt="Aperçu" className="h-16 w-12 rounded-lg border border-slate-200 object-cover" />
                                    )}
                                </div>
                            </div>

                            <div>
                                <span className="text-sm font-medium text-navy-950">Document (PDF)</span>
                                <div className="mt-2">
                                    <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                                        <FilePdfIcon size={16} weight="duotone" aria-hidden="true" className="mr-2" />
                                        Choisir le PDF
                                        <input type="file" accept="application/pdf" className="sr-only" onChange={(event) => setDocument(event.target.files?.[0] ?? null)} />
                                    </label>
                                    {document && <p className="mt-2 truncate text-sm text-slate-600">{document.name}</p>}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="rapport-date" className="text-sm font-medium text-navy-950">Date de publication (optionnelle)</label>
                            <input id="rapport-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className={`${fieldClass} mt-2 h-12`} />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button type="submit" disabled={create.isPending} className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none">
                            {create.isPending ? "Publication en cours…" : "Publier le rapport"}
                        </button>
                    </div>
                </form>

                <section className="mt-16">
                    <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Rapports publiés</h2>

                    {isLoading ? (
                        <p className="mt-4 text-slate-600">Chargement…</p>
                    ) : rapports && rapports.length === 0 ? (
                        <p className="mt-4 text-slate-600">Aucun rapport pour l’instant.</p>
                    ) : (
                        <>
                            <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Couverture</th>
                                            <th className="px-5 py-3 font-medium">Titre</th>
                                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {page.items.map((rapport) => {
                                            const cover = fileUrl(rapport.coverImage);
                                            return (
                                                <tr key={rapport.id} className="bg-white">
                                                    <td className="px-5 py-4">
                                                        {cover && (
                                                            // eslint-disable-next-line @next/next/no-img-element
                                                            <img src={cover} alt="" className="h-14 w-10 rounded-lg border border-slate-200 object-cover" />
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 font-medium text-navy-950">{rapport.title}</td>
                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-end">
                                                            <button type="button" onClick={() => onDelete(rapport)} disabled={remove.isPending} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-rose-600 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-60 motion-reduce:transition-none" aria-label={`Supprimer « ${rapport.title} »`}>
                                                                <TrashIcon size={16} aria-hidden="true" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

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