"use client";

import { useState, type SubmitEvent} from "react";
import {
    CheckCircleIcon,
    PencilSimpleIcon,
    PlusIcon,
    TrashIcon,
    WarningCircleIcon,
    XIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useUploadArticleImage } from "@/hooks/use-articles";
import { usePartenaires } from "@/hooks/use-partenaires";
import { usePagination } from "@/hooks/use-pagination";
import {
    useCreateProjet,
    useDeleteProjet,
    useProjetsAdmin,
    useSetProjetCover,
    useUpdateProjet,
} from "@/hooks/use-projets";
import type { ProjectWriteInput } from "@/api/projects";
import { getErrorMessage } from "@/lib/api/errors";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { STATUT_LABEL, type ProjectStatut } from "@/lib/project-statut";
import { isBlankHtml } from "@/lib/text";
import type { Project } from "@/types";
import { RichTextEditor } from "./rich-text-editor";

const PER_PAGE = 10;

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

type Status = { kind: "success" | "error"; text: string } | null;

interface ProjetForm {
    titre: string;
    resume: string;
    description: string;
    slug: string;
    statut: ProjectStatut;
    zone: string;
    dateDebut: string;
    dateFin: string;
    publie: boolean | undefined;
    notifier: boolean;
    partenaireIds: number[];
}

const EMPTY_FORM: ProjetForm = {
    titre: "",
    resume: "",
    description: "",
    slug: "",
    statut: "planifie",
    zone: "",
    dateDebut: "",
    dateFin: "",
    publie: false,
    notifier: false,
    partenaireIds: [],
};

function toPayload(form: ProjetForm): ProjectWriteInput {
    return {
        titre: form.titre,
        resume: form.resume,
        description: form.description,
        statut: form.statut,
        publie: form.publie,
        notifier: form.notifier,
        partenaire_ids: form.partenaireIds,
        ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
        ...(form.zone.trim() ? { zone: form.zone.trim() } : {}),
        ...(form.dateDebut ? { date_debut: form.dateDebut } : {}),
        ...(form.dateFin ? { date_fin: form.dateFin } : {}),
    };
}

function validate(form: ProjetForm): string | null {
    if (form.titre.trim().length < 3) return "Le titre est obligatoire (3 caractères minimum).";
    if (!form.resume.trim()) return "Le résumé est obligatoire.";
    if (isBlankHtml(form.description)) return "La description est obligatoire.";
    if (form.dateDebut && form.dateFin && form.dateFin < form.dateDebut) {
        return "La date de fin ne peut pas précéder la date de début.";
    }
    return null;
}

export function ProjetsAdmin() {
    const { data: projets, isLoading } = useProjetsAdmin();
    const { data: partenaires } = usePartenaires();
    const create = useCreateProjet();
    const update = useUpdateProjet();
    const remove = useDeleteProjet();
    const setCover = useSetProjetCover();
    const uploadImage = useUploadArticleImage();

    const [form, setForm] = useState<ProjetForm>(EMPTY_FORM);
    const [formKey, setFormKey] = useState(0);
    const [status, setStatus] = useState<Status>(null);

    const [editing, setEditing] = useState<Project | null>(null);
    const [editForm, setEditForm] = useState<ProjetForm>(EMPTY_FORM);
    const [editKey, setEditKey] = useState(0);
    const [coverFile, setCoverFile] = useState<File | null>(null);

    const page = usePagination(projets ?? [], PER_PAGE);

    const setField = <K extends keyof ProjetForm>(key: K, value: ProjetForm[K]) =>
        setForm((f) => ({ ...f, [key]: value }));

    const setEditField = <K extends keyof ProjetForm>(key: K, value: ProjetForm[K]) =>
        setEditForm((f) => ({ ...f, [key]: value }));

    function togglePartenaire(ids: number[], id: number): number[] {
        return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    }

    function resetForm() {
        setForm(EMPTY_FORM);
        setFormKey((k) => k + 1);
    }

    function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus(null);
        const error = validate(form);
        if (error) {
            setStatus({ kind: "error", text: error });
            return;
        }
        create.mutate(toPayload(form), {
            onSuccess: () => {
                setStatus({ kind: "success", text: "Projet créé avec succès." });
                resetForm();
            },
            onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
        });
    }

    function openEdit(projet: Project) {
        setEditing(projet);
        setEditForm({
            titre: projet.title,
            resume: projet.resume,
            description: projet.description,
            slug: projet.slug,
            statut: projet.statut,
            zone: projet.location ?? "",
            dateDebut: projet.startDate ?? "",
            dateFin: projet.endDate ?? "",
            publie: projet.publie,
            notifier: false,
            partenaireIds: projet.partenaires.map((p) => Number(p.id)),
        });
        setEditKey((k) => k + 1);
        setCoverFile(null);
    }

    function onSubmitEdit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editing) return;
        setStatus(null);
        const error = validate(editForm);
        if (error) {
            setStatus({ kind: "error", text: error });
            return;
        }
        update.mutate(
            { id: editing.id, input: toPayload(editForm) },
            {
                onSuccess: () => {
                    if (coverFile) {
                        setCover.mutate(
                            { id: editing.id, file: coverFile },
                            { onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }) },
                        );
                    }
                    setEditing(null);
                    setStatus({ kind: "success", text: "Projet modifié avec succès." });
                },
                onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
            },
        );
    }

    function onDelete(projet: Project) {
        if (!window.confirm(`Supprimer le projet « ${projet.title} » ?`)) return;
        remove.mutate(projet.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Projet supprimé." }),
            onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
        });
    }

    const renderFields = (
        f: ProjetForm,
        onField: <K extends keyof ProjetForm>(key: K, value: ProjetForm[K]) => void,
        editorKey: number,
    ) => (
        <div className="grid gap-6">
            <div>
                <label className="text-sm font-medium text-navy-950">Titre</label>
                <input type="text" value={f.titre} onChange={(e) => onField("titre", e.target.value)} maxLength={255} placeholder="Titre du projet…" className={`${fieldClass} mt-2 h-12`} />
            </div>

            <div>
                <label className="text-sm font-medium text-navy-950">Résumé</label>
                <textarea value={f.resume} onChange={(e) => onField("resume", e.target.value)} maxLength={500} rows={3} placeholder="Résumé court (visible dans les cartes)…" className={`${fieldClass} mt-2 resize-y py-3`} />
                <p className="mt-1.5 text-right text-xs tabular-nums text-slate-500">{f.resume.length} / 500</p>
            </div>

            <div>
                <span className="text-sm font-medium text-navy-950">Description</span>
                <div className="mt-2">
                    <RichTextEditor
                        key={editorKey}
                        value={f.description}
                        onChange={(html) => onField("description", html)}
                        onUploadImage={(file) => uploadImage.mutateAsync(file)}
                        placeholder="Décrivez le projet…"
                    />
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div>
                    <label className="text-sm font-medium text-navy-950">Slug (optionnel)</label>
                    <input type="text" value={f.slug} onChange={(e) => onField("slug", e.target.value)} placeholder="auto-généré si vide" className={`${fieldClass} mt-2 h-12`} />
                </div>
                <div>
                    <label className="text-sm font-medium text-navy-950">Statut</label>
                    <select value={f.statut} onChange={(e) => onField("statut", e.target.value as ProjectStatut)} className={`${fieldClass} mt-2 h-12`}>
                        <option value="planifie">À venir</option>
                        <option value="en_cours">En cours</option>
                        <option value="termine">Terminé</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="text-sm font-medium text-navy-950">Zone / lieu</label>
                <input type="text" value={f.zone} onChange={(e) => onField("zone", e.target.value)} placeholder="Ex. Sud-Kivu — Luhwindja" className={`${fieldClass} mt-2 h-12`} />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div>
                    <label className="text-sm font-medium text-navy-950">Date de début</label>
                    <input type="date" value={f.dateDebut} onChange={(e) => onField("dateDebut", e.target.value)} className={`${fieldClass} mt-2 h-12`} />
                </div>
                <div>
                    <label className="text-sm font-medium text-navy-950">Date de fin</label>
                    <input type="date" value={f.dateFin} onChange={(e) => onField("dateFin", e.target.value)} className={`${fieldClass} mt-2 h-12`} />
                </div>
            </div>

            <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm font-medium text-navy-950">
                    <input type="checkbox" checked={f.publie} onChange={(e) => onField("publie", e.target.checked)} className="size-4" />
                    Publier (visible sur le site)
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-navy-950">
                    <input type="checkbox" checked={f.notifier} onChange={(e) => onField("notifier", e.target.checked)} className="size-4" />
                    Notifier la newsletter
                </label>
            </div>

            <div>
                <span className="text-sm font-medium text-navy-950">Partenaires liés</span>
                <div className="mt-2 flex flex-wrap gap-2">
                    {(partenaires ?? []).map((partenaire) => {
                        const id = Number(partenaire.id);
                        return (
                            <label key={partenaire.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 transition-colors hover:border-navy-950">
                                <input type="checkbox" checked={f.partenaireIds.includes(id)} onChange={() => onField("partenaireIds", togglePartenaire(f.partenaireIds, id))} className="size-4" />
                                {partenaire.name}
                            </label>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    return (
        <div className="px-5 pb-24 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Publier un projet</h1>
                <p className="mt-2 text-slate-600">Créez et gérez les projets de l’IFEDD.</p>

                {status && (
                    <div role="status" className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${status.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
                        {status.kind === "success" ? <CheckCircleIcon size={20} weight="duotone" aria-hidden="true" /> : <WarningCircleIcon size={20} weight="duotone" aria-hidden="true" />}
                        <span>{status.text}</span>
                    </div>
                )}

                <form onSubmit={onSubmit} noValidate className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    {renderFields(form, setField, formKey)}
                    <div className="mt-8 flex justify-end">
                        <button type="submit" disabled={create.isPending} className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none">
                            {create.isPending ? "Création…" : "Créer le projet"}
                        </button>
                    </div>
                </form>

                <section className="mt-16">
                    <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Projets</h2>

                    {isLoading ? (
                        <p className="mt-4 text-slate-600">Chargement…</p>
                    ) : projets && projets.length === 0 ? (
                        <p className="mt-4 text-slate-600">Aucun projet pour l’instant.</p>
                    ) : (
                        <>
                            <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Titre</th>
                                            <th className="px-5 py-3 font-medium">Statut</th>
                                            <th className="px-5 py-3 font-medium">Publié</th>
                                            <th className="px-5 py-3 font-medium">Date</th>
                                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {page.items.map((projet) => (
                                            <tr key={projet.id} className="bg-white">
                                                <td className="max-w-md px-5 py-4 font-medium text-navy-950">
                                                    <span className="line-clamp-2">{projet.title}</span>
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-sm font-medium text-slate-700">
                                                        {STATUT_LABEL[projet.statut]}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-4 text-slate-600">{projet.publie ? "Oui" : "Non"}</td>
                                                <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(projet.publishedAt ?? projet.createdAt)}</td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button type="button" onClick={() => openEdit(projet)} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none" aria-label={`Modifier « ${projet.title} »`}>
                                                            <PencilSimpleIcon size={16} aria-hidden="true" />
                                                        </button>
                                                        <button type="button" onClick={() => onDelete(projet)} disabled={remove.isPending} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-rose-600 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-60 motion-reduce:transition-none" aria-label={`Supprimer « ${projet.title} »`}>
                                                            <TrashIcon size={16} aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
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

            {editing && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
                    <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm" aria-hidden="true" onClick={() => setEditing(null)} />
                    <div className="relative z-10 mt-10 w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-navy-950">Modifier le projet</h2>
                            <button type="button" onClick={() => setEditing(null)} className="inline-flex size-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-950 motion-reduce:transition-none" aria-label="Fermer">
                                <XIcon size={18} aria-hidden="true" />
                            </button>
                        </div>

                        <form onSubmit={onSubmitEdit} noValidate className="mt-6">
                            <div className="grid gap-6">
                                <div>
                                    <span className="text-sm font-medium text-navy-950">Couverture</span>
                                    <div className="mt-2 flex flex-wrap items-center gap-4">
                                        <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                                            <PlusIcon size={16} weight="bold" aria-hidden="true" className="mr-2" />
                                            Changer la couverture
                                            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)} />
                                        </label>
                                        {coverFile && <span className="text-sm text-slate-600">{coverFile.name}</span>}
                                        {editing.image && fileUrl(editing.image) && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={fileUrl(editing.image)!} alt="" className="h-16 w-24 rounded-xl border border-slate-200 object-cover" />
                                        )}
                                    </div>
                                </div>

                                {renderFields(editForm, setEditField, editKey)}
                            </div>

                            <div className="mt-8 flex justify-end gap-3">
                                <button type="button" onClick={() => setEditing(null)} className="inline-flex h-12 items-center rounded-full border border-slate-200 px-6 text-base font-semibold text-navy-950 transition-colors hover:border-navy-950 motion-reduce:transition-none">Annuler</button>
                                <button type="submit" disabled={update.isPending || setCover.isPending} className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none">
                                    {update.isPending ? "Modification…" : "Modifier"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}