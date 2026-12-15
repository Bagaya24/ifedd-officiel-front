"use client";

import { type SubmitEvent, useState } from "react";
import { CheckCircleIcon, PlusIcon, TrashIcon, WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { useCreatePhoto, useDeletePhoto, usePhotos } from "@/hooks/use-gallery";
import { usePagination } from "@/hooks/use-pagination";
import { getErrorMessage } from "@/lib/api/errors";
import { fileUrl } from "@/lib/files";
import { photoCreateSchema } from "@/schemas/forms";
import type { Photo } from "@/types";

const PER_PAGE = 9;

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

type Status = { kind: "success" | "error"; text: string } | null;

export function PhotosAdmin() {
    const { data: photos, isLoading } = usePhotos();
    const create = useCreatePhoto();
    const remove = useDeletePhoto();

    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [legend, setLegend] = useState("");
    const [status, setStatus] = useState<Status>(null);

    const page = usePagination(photos ?? [], PER_PAGE);

    function reset() {
        setImage(null);
        setImagePreview(null);
        setLegend("");
    }

    function onImageChange(file: File | undefined) {
        if (!file) return;
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
    }

    function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus(null);
        const parsed = photoCreateSchema.safeParse({ legend, image });
        if (!parsed.success) {
            setStatus({ kind: "error", text: parsed.error.issues[0]?.message ?? "Formulaire invalide." });
            return;
        }
        create.mutate(parsed.data, {
            onSuccess: () => {
                setStatus({ kind: "success", text: "Photo ajoutée avec succès." });
                reset();
            },
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    function onDelete(photo: Photo) {
        if (!window.confirm("Supprimer cette photo ?")) return;
        remove.mutate(photo.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Photo supprimée." }),
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    return (
        <div className="px-5 pb-24 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Publier une photo</h1>
                <p className="mt-2 text-slate-600">Ajoutez une photo à la galerie.</p>

                {status && (
                    <div role="status" className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${status.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
                        {status.kind === "success" ? <CheckCircleIcon size={20} weight="duotone" aria-hidden="true" /> : <WarningCircleIcon size={20} weight="duotone" aria-hidden="true" />}
                        <span>{status.text}</span>
                    </div>
                )}

                <form onSubmit={onSubmit} noValidate className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="grid gap-6">
                        <div>
                            <span className="text-sm font-medium text-navy-950">Image</span>
                            <div className="mt-2 flex flex-wrap items-center gap-4">
                                <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                                    <PlusIcon size={16} weight="bold" aria-hidden="true" className="mr-2" />
                                    Choisir une image
                                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => onImageChange(event.target.files?.[0])} />
                                </label>
                                {imagePreview && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={imagePreview} alt="Aperçu" className="h-20 w-32 rounded-xl border border-slate-200 object-cover" />
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="photo-legend" className="text-sm font-medium text-navy-950">Légende</label>
                            <input id="photo-legend" type="text" value={legend} onChange={(event) => setLegend(event.target.value)} maxLength={250} placeholder="Légende de la photo…" className={`${fieldClass} mt-2 h-12`} />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button type="submit" disabled={create.isPending} className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none">
                            {create.isPending ? "Ajout en cours…" : "Ajouter la photo"}
                        </button>
                    </div>
                </form>

                <section className="mt-16">
                    <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Photos publiées</h2>

                    {isLoading ? (
                        <p className="mt-4 text-slate-600">Chargement…</p>
                    ) : photos && photos.length === 0 ? (
                        <p className="mt-4 text-slate-600">Aucune photo pour l’instant.</p>
                    ) : (
                        <>
                            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {page.items.map((photo) => {
                                    const src = fileUrl(photo.fileName);
                                    return (
                                        <li key={photo.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                                            {src && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={src} alt="" className="aspect-4/3 w-full object-cover" />
                                            )}
                                            {photo.legend && (
                                                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy-950/85 to-transparent p-3 pt-12">
                                                    <p className="line-clamp-2 text-sm font-medium text-white">{photo.legend}</p>
                                                </div>
                                            )}
                                            <button type="button" onClick={() => onDelete(photo)} disabled={remove.isPending} className="absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-full bg-white/90 text-rose-600 opacity-0 transition-opacity hover:bg-rose-600 hover:text-white disabled:opacity-60 group-hover:opacity-100 motion-reduce:transition-none" aria-label="Supprimer cette photo">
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