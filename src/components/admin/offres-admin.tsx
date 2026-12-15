"use client";

import { useState, type SubmitEvent } from "react";
import {
    CheckCircleIcon,
    CheckIcon,
    PencilSimpleIcon,
    TrashIcon,
    WarningCircleIcon,
    XCircleIcon,
    XIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useUploadArticleImage } from "@/hooks/use-articles";
import {
    useCloseOffre,
    useCreateOffre,
    useDeleteOffre,
    useOffresAdmin,
    usePublishOffre,
    useUpdateOffre,
} from "@/hooks/use-offres";
import { usePagination } from "@/hooks/use-pagination";
import { useProjetsAdmin } from "@/hooks/use-projets";
import type { OffreWriteInput, TypeContrat } from "@/api/offres";
import { getErrorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import { isBlankHtml } from "@/lib/text";
import type { Offre } from "@/types";
import { RichTextEditor } from "./rich-text-editor";

const PER_PAGE = 10;

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

const CONTRAT_LABEL: Record<TypeContrat, string> = {
    cdi: "CDI",
    cdd: "CDD",
    stage: "Stage",
    consultance: "Consultance",
    benevolat: "Bénévolat",
};

const ETAT_LABEL: Record<string, string> = {
    brouillon: "Brouillon",
    ouverte: "Ouverte",
    expiree: "Expirée",
    cloturee: "Clôturée",
};

const ETAT_CLASS: Record<string, string> = {
    brouillon: "border-slate-300 bg-slate-100 text-slate-600",
    ouverte: "border-emerald-600/25 bg-emerald-50 text-emerald-800",
    expiree: "border-amber-600/25 bg-amber-50 text-amber-800",
    cloturee: "border-slate-300 bg-slate-100 text-slate-600",
};

type Status = { kind: "success" | "error"; text: string } | null;

interface OffreForm {
    titre: string;
    typeContrat: TypeContrat;
    lieu: string;
    nbPostes: string;
    dateLimite: string;
    projetId: number | "";
    description: string;
    missions: string;
    profil: string;
    lettreRequise: boolean;
    autresDocuments: boolean;
}

const EMPTY_FORM: OffreForm = {
    titre: "",
    typeContrat: "cdi",
    lieu: "",
    nbPostes: "1",
    dateLimite: "",
    projetId: "",
    description: "",
    missions: "",
    profil: "",
    lettreRequise: false,
    autresDocuments: false,
};

function toPayload(f: OffreForm): OffreWriteInput {
    return {
        titre: f.titre,
        description: f.description,
        type_contrat: f.typeContrat,
        nb_postes: Number(f.nbPostes) || 1,
        lettre_requise: f.lettreRequise,
        autres_documents_autorises: f.autresDocuments,
        ...(f.missions.trim() ? { missions: f.missions.trim() } : {}),
        ...(f.profil.trim() ? { profil: f.profil.trim() } : {}),
        ...(f.lieu.trim() ? { lieu: f.lieu.trim() } : {}),
        ...(f.projetId !== "" ? { projet_id: Number(f.projetId) } : {}),
        ...(f.dateLimite ? { date_limite: f.dateLimite } : {}),
    };
}

function validate(f: OffreForm): string | null {
    if (f.titre.trim().length < 3) return "Le titre est obligatoire (3 caractères minimum).";
    if (isBlankHtml(f.description)) return "La description est obligatoire.";
    return null;
}

export function OffresAdmin() {
    const { data: offres, isLoading } = useOffresAdmin();
    const { data: projets } = useProjetsAdmin();
    const create = useCreateOffre();
    const update = useUpdateOffre();
    const remove = useDeleteOffre();
    const publish = usePublishOffre();
    const close = useCloseOffre();
    const uploadImage = useUploadArticleImage();

    const [form, setForm] = useState<OffreForm>(EMPTY_FORM);
    const [formKey, setFormKey] = useState(0);
    const [status, setStatus] = useState<Status>(null);

    const [editing, setEditing] = useState<Offre | null>(null);
    const [editForm, setEditForm] = useState<OffreForm>(EMPTY_FORM);
    const [editKey, setEditKey] = useState(0);

    const page = usePagination(offres ?? [], PER_PAGE);

    const setField = <K extends keyof OffreForm>(key: K, value: OffreForm[K]) =>
        setForm((f) => ({ ...f, [key]: value }));
    const setEditField = <K extends keyof OffreForm>(key: K, value: OffreForm[K]) =>
        setEditForm((f) => ({ ...f, [key]: value }));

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
                setStatus({ kind: "success", text: "Offre créée (brouillon)." });
                resetForm();
            },
            onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
        });
    }

    function openEdit(offre: Offre) {
        setEditing(offre);
        setEditForm({
            titre: offre.title,
            typeContrat: offre.contractType,
            lieu: offre.location ?? "",
            nbPostes: String(offre.positions),
            dateLimite: offre.deadline ?? "",
            projetId: offre.projectId ?? "",
            description: offre.description ?? "",
            missions: offre.missions ?? "",
            profil: offre.profil ?? "",
            lettreRequise: offre.lettreRequise,
            autresDocuments: offre.autresDocumentsAutorises,
        });
        setEditKey((k) => k + 1);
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
                    setEditing(null);
                    setStatus({ kind: "success", text: "Offre modifiée." });
                },
                onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
            },
        );
    }

    function onPublish(offre: Offre) {
        publish.mutate(offre.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Offre publiée." }),
            onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
        });
    }

    function onClose(offre: Offre) {
        close.mutate(offre.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Offre clôturée." }),
            onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
        });
    }

    function onDelete(offre: Offre) {
        if (!window.confirm(`Supprimer l'offre « ${offre.title} » ?`)) return;
        remove.mutate(offre.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Offre supprimée." }),
            onError: (err) => setStatus({ kind: "error", text: getErrorMessage(err) }),
        });
    }

    const renderFields = (
        f: OffreForm,
        onField: <K extends keyof OffreForm>(key: K, value: OffreForm[K]) => void,
        editorKey: number,
    ) => (
        <div className="grid gap-6">
            <div>
                <label className="text-sm font-medium text-navy-950">Titre</label>
                <input type="text" value={f.titre} onChange={(e) => onField("titre", e.target.value)} maxLength={255} placeholder="Intitulé du poste…" className={`${fieldClass} mt-2 h-12`} />
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
                <div>
                    <label className="text-sm font-medium text-navy-950">Type de contrat</label>
                    <select value={f.typeContrat} onChange={(e) => onField("typeContrat", e.target.value as TypeContrat)} className={`${fieldClass} mt-2 h-12`}>
                        <option value="cdi">CDI</option>
                        <option value="cdd">CDD</option>
                        <option value="stage">Stage</option>
                        <option value="consultance">Consultance</option>
                        <option value="benevolat">Bénévolat</option>
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium text-navy-950">Lieu</label>
                    <input type="text" value={f.lieu} onChange={(e) => onField("lieu", e.target.value)} placeholder="Ex. Goma" className={`${fieldClass} mt-2 h-12`} />
                </div>
                <div>
                    <label className="text-sm font-medium text-navy-950">Nombre de postes</label>
                    <input type="number" min={1} max={100} value={f.nbPostes} onChange={(e) => onField("nbPostes", e.target.value)} className={`${fieldClass} mt-2 h-12`} />
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
                <div>
                    <label className="text-sm font-medium text-navy-950">Date limite</label>
                    <input type="date" value={f.dateLimite} onChange={(e) => onField("dateLimite", e.target.value)} className={`${fieldClass} mt-2 h-12`} />
                </div>
                <div>
                    <label className="text-sm font-medium text-navy-950">Projet lié (optionnel)</label>
                    <select value={String(f.projetId)} onChange={(e) => onField("projetId", e.target.value === "" ? "" : Number(e.target.value))} className={`${fieldClass} mt-2 h-12`}>
                        <option value="">Aucun</option>
                        {(projets ?? []).map((projet) => (
                            <option key={projet.id} value={projet.id}>{projet.title}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <span className="text-sm font-medium text-navy-950">Description</span>
                <div className="mt-2">
                    <RichTextEditor
                        key={editorKey}
                        value={f.description}
                        onChange={(html) => onField("description", html)}
                        onUploadImage={(file) => uploadImage.mutateAsync(file)}
                        placeholder="Décrivez le poste…"
                    />
                </div>
            </div>

            <div>
                <label className="text-sm font-medium text-navy-950">Missions (optionnel, texte libre)</label>
                <textarea value={f.missions} onChange={(e) => onField("missions", e.target.value)} rows={4} placeholder="Les missions du poste…" className={`${fieldClass} mt-2 resize-y py-3`} />
            </div>

            <div>
                <label className="text-sm font-medium text-navy-950">Profil recherché (optionnel, texte libre)</label>
                <textarea value={f.profil} onChange={(e) => onField("profil", e.target.value)} rows={4} placeholder="Le profil attendu…" className={`${fieldClass} mt-2 resize-y py-3`} />
            </div>

            <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm font-medium text-navy-950">
                    <input type="checkbox" checked={f.lettreRequise} onChange={(e) => onField("lettreRequise", e.target.checked)} className="size-4" />
                    Lettre de motivation obligatoire
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-navy-950">
                    <input type="checkbox" checked={f.autresDocuments} onChange={(e) => onField("autresDocuments", e.target.checked)} className="size-4" />
                    Autres documents autorisés
                </label>
            </div>
        </div>
    );

    return (
        <div className="px-5 pb-24 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Publier une offre</h1>
                <p className="mt-2 text-slate-600">Créez et gérez les offres d’emploi (brouillon → publiée → clôturée).</p>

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
                            {create.isPending ? "Création…" : "Créer l’offre (brouillon)"}
                        </button>
                    </div>
                </form>

                <section className="mt-16">
                    <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Offres</h2>

                    {isLoading ? (
                        <p className="mt-4 text-slate-600">Chargement…</p>
                    ) : offres && offres.length === 0 ? (
                        <p className="mt-4 text-slate-600">Aucune offre pour l’instant.</p>
                    ) : (
                        <>
                            <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Titre</th>
                                            <th className="px-5 py-3 font-medium">Contrat</th>
                                            <th className="px-5 py-3 font-medium">État</th>
                                            <th className="px-5 py-3 font-medium">Limite</th>
                                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {page.items.map((offre) => (
                                            <tr key={offre.id} className="bg-white">
                                                <td className="max-w-md px-5 py-4 font-medium text-navy-950">
                                                    <span className="line-clamp-2">{offre.title}</span>
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-4 text-slate-600">{CONTRAT_LABEL[offre.contractType]}</td>
                                                <td className="whitespace-nowrap px-5 py-4">
                                                    <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-medium ${ETAT_CLASS[offre.etat] ?? "border-slate-300 bg-slate-100 text-slate-600"}`}>
                                                        {ETAT_LABEL[offre.etat] ?? offre.etat}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-4 text-slate-600">{offre.deadline ? formatDate(offre.deadline) : "—"}</td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button type="button" onClick={() => openEdit(offre)} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none" aria-label={`Modifier « ${offre.title} »`}>
                                                            <PencilSimpleIcon size={16} aria-hidden="true" />
                                                        </button>
                                                        {offre.etat === "brouillon" && (
                                                            <button type="button" onClick={() => onPublish(offre)} disabled={publish.isPending} className="inline-flex size-9 items-center justify-center rounded-full border border-emerald-600/25 bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white disabled:opacity-60 motion-reduce:transition-none" aria-label={`Publier « ${offre.title} »`}>
                                                                <CheckIcon size={16} aria-hidden="true" />
                                                            </button>
                                                        )}
                                                        {(offre.etat === "ouverte" || offre.etat === "expiree") && (
                                                            <button type="button" onClick={() => onClose(offre)} disabled={close.isPending} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-900 hover:text-white disabled:opacity-60 motion-reduce:transition-none" aria-label={`Clôturer « ${offre.title} »`}>
                                                                <XCircleIcon size={16} aria-hidden="true" />
                                                            </button>
                                                        )}
                                                        {offre.etat === "brouillon" && (
                                                            <button type="button" onClick={() => onDelete(offre)} disabled={remove.isPending} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-rose-600 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-60 motion-reduce:transition-none" aria-label={`Supprimer « ${offre.title} »`}>
                                                                <TrashIcon size={16} aria-hidden="true" />
                                                            </button>
                                                        )}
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
                            <h2 className="text-xl font-semibold text-navy-950">Modifier l’offre</h2>
                            <button type="button" onClick={() => setEditing(null)} className="inline-flex size-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-950 motion-reduce:transition-none" aria-label="Fermer">
                                <XIcon size={18} aria-hidden="true" />
                            </button>
                        </div>

                        <form onSubmit={onSubmitEdit} noValidate className="mt-6">
                            {renderFields(editForm, setEditField, editKey)}
                            <div className="mt-8 flex justify-end gap-3">
                                <button type="button" onClick={() => setEditing(null)} className="inline-flex h-12 items-center rounded-full border border-slate-200 px-6 text-base font-semibold text-navy-950 transition-colors hover:border-navy-950 motion-reduce:transition-none">Annuler</button>
                                <button type="submit" disabled={update.isPending} className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none">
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