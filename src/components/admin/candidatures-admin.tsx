"use client";

import { useState } from "react";
import {
    CheckCircleIcon,
    DownloadSimpleIcon,
    EyeIcon,
    TrashIcon,
    WarningCircleIcon,
    XIcon,
} from "@phosphor-icons/react/dist/ssr";
import { browserApi } from "@/api/browser";
import {
    useCandidatures,
    useDeleteCandidature,
    useUpdateCandidatureStatut,
} from "@/hooks/use-candidatures";
import { useOffresAdmin } from "@/hooks/use-offres";
import { usePagination } from "@/hooks/use-pagination";
import { getErrorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import type { Candidature, CandidatureDetail, CandidatureDocument, StatutCandidature } from "@/types";

const PER_PAGE = 20;

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

const STATUT_LABEL: Record<StatutCandidature, string> = {
    nouvelle: "Nouvelle",
    vue: "Vue",
    preselectionnee: "Présélectionnée",
    rejetee: "Rejetée",
    retenue: "Retenue",
};

// const STATUT_CLASS: Record<StatutCandidature, string> = {
//     nouvelle: "border-sky-600/25 bg-sky-50 text-sky-800",
//     vue: "border-slate-300 bg-slate-100 text-slate-600",
//     preselectionnee: "border-violet-600/25 bg-violet-50 text-violet-800",
//     rejetee: "border-rose-600/25 bg-rose-50 text-rose-700",
//     retenue: "border-emerald-600/25 bg-emerald-50 text-emerald-800",
// };

const DOC_LABEL: Record<string, string> = {
    cv: "CV",
    lettre: "Lettre de motivation",
    autre: "Autre document",
};

function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

type Status = { kind: "success" | "error"; text: string } | null;

export function CandidaturesAdmin() {
    const { data: offres } = useOffresAdmin();
    const [offreId, setOffreId] = useState<number | "">("");
    const [status, setStatus] = useState<Status>(null);
    const [detail, setDetail] = useState<CandidatureDetail | null>(null);

    const { data: candidatures, isLoading } = useCandidatures(offreId === "" ? null : offreId);
    const updateStatut = useUpdateCandidatureStatut();
    const remove = useDeleteCandidature();
    const page = usePagination(candidatures ?? [], PER_PAGE);

    async function onDownload(candidatureId: string | number, document: CandidatureDocument) {
        try {
            const { url } = await browserApi.candidature.getDocumentUrl(candidatureId, document.id);
            window.open(url, "_blank", "noopener,noreferrer");
        } catch (error) {
            setStatus({ kind: "error", text: getErrorMessage(error) });
        }
    }

    async function openDetail(candidature: Candidature) {
        try {
            setDetail(await browserApi.candidature.adminGet(candidature.id));
        } catch (error) {
            setStatus({ kind: "error", text: getErrorMessage(error) });
        }
    }

    function onStatutChange(candidature: Candidature, statut: StatutCandidature) {
        updateStatut.mutate(
            { id: candidature.id, statut },
            {
                onSuccess: () => setStatus({ kind: "success", text: `Statut mis à jour (${STATUT_LABEL[statut]}).` }),
                onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
            },
        );
    }

    function onDelete(candidature: Candidature) {
        if (!window.confirm(`Supprimer la candidature « ${candidature.reference} » ?`)) return;
        remove.mutate(candidature.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Candidature supprimée." }),
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    return (
        <div className="px-5 pb-24 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-6xl">
                <h1 className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Candidatures</h1>
                <p className="mt-2 text-slate-600">Consultez et téléchargez les dossiers par offre.</p>

                {status && (
                    <div role="status" className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${status.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
                        {status.kind === "success" ? <CheckCircleIcon size={20} weight="duotone" aria-hidden="true" /> : <WarningCircleIcon size={20} weight="duotone" aria-hidden="true" />}
                        <span>{status.text}</span>
                    </div>
                )}

                <div className="mt-8">
                    <label htmlFor="offre-select" className="text-sm font-medium text-navy-950">Offre</label>
                    <select
                        id="offre-select"
                        value={String(offreId)}
                        onChange={(e) => setOffreId(e.target.value === "" ? "" : Number(e.target.value))}
                        className={`${fieldClass} mt-2 h-12`}
                    >
                        <option value="">Choisir une offre…</option>
                        {(offres ?? []).map((offre) => (
                            <option key={offre.id} value={offre.id}>
                                {offre.reference} — {offre.title}
                            </option>
                        ))}
                    </select>
                </div>

                {offreId === "" ? (
                    <p className="mt-8 text-slate-600">Sélectionnez une offre pour afficher ses candidatures.</p>
                ) : isLoading ? (
                    <p className="mt-8 text-slate-600">Chargement…</p>
                ) : candidatures && candidatures.length === 0 ? (
                    <p className="mt-8 text-slate-600">Aucune candidature pour cette offre.</p>
                ) : (
                    <>
                        <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-600">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Référence</th>
                                        <th className="px-5 py-3 font-medium">Candidat</th>
                                        <th className="px-5 py-3 font-medium">Contact</th>
                                        <th className="px-5 py-3 font-medium">Statut</th>
                                        <th className="px-5 py-3 font-medium">Docs</th>
                                        <th className="px-5 py-3 font-medium">Date</th>
                                        <th className="px-5 py-3 text-right font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {page.items.map((candidature) => (
                                        <tr key={candidature.id} className="bg-white">
                                            <td className="whitespace-nowrap px-5 py-4 font-mono text-navy-950">{candidature.reference}</td>
                                            <td className="px-5 py-4 font-medium text-navy-950">{candidature.nomComplet ?? "—"}</td>
                                            <td className="px-5 py-4 text-slate-600">
                                                {candidature.email ?? "—"}
                                                {candidature.telephone && <div className="text-xs text-slate-500">{candidature.telephone}</div>}
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4">
                                                <select
                                                    value={candidature.statut}
                                                    onChange={(e) => onStatutChange(candidature, e.target.value as StatutCandidature)}
                                                    disabled={updateStatut.isPending}
                                                    className="h-9 rounded-full border border-slate-200 px-3 text-sm text-navy-950 outline-none transition focus:border-brand-500"
                                                >
                                                    {Object.entries(STATUT_LABEL).map(([value, label]) => (
                                                        <option key={value} value={value}>{label}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-4 text-slate-600">{candidature.nbDocuments}</td>
                                            <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(candidature.createdAt)}</td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button type="button" onClick={() => openDetail(candidature)} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none" aria-label={`Voir « ${candidature.reference} »`}>
                                                        <EyeIcon size={16} aria-hidden="true" />
                                                    </button>
                                                    <button type="button" onClick={() => onDelete(candidature)} disabled={remove.isPending} className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-rose-600 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-60 motion-reduce:transition-none" aria-label={`Supprimer « ${candidature.reference} »`}>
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
            </div>

            {detail && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
                    <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm" aria-hidden="true" onClick={() => setDetail(null)} />
                    <div className="relative z-10 mt-10 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-navy-950">Dossier {detail.reference}</h2>
                            <button type="button" onClick={() => setDetail(null)} className="inline-flex size-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-950 motion-reduce:transition-none" aria-label="Fermer">
                                <XIcon size={18} aria-hidden="true" />
                            </button>
                        </div>

                        <dl className="mt-6 grid gap-4 text-sm">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <dt className="text-slate-500">Candidat</dt>
                                    <dd className="font-medium text-navy-950">{detail.nomComplet ?? "—"}</dd>
                                </div>
                                <div>
                                    <dt className="text-slate-500">E-mail</dt>
                                    <dd className="break-all text-navy-950">{detail.email ?? "—"}</dd>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <dt className="text-slate-500">Téléphone</dt>
                                    <dd className="text-navy-950">{detail.telephone ?? "—"}</dd>
                                </div>
                                <div>
                                    <dt className="text-slate-500">Statut</dt>
                                    <dd>
                                        <select
                                            value={detail.statut}
                                            onChange={(e) => onStatutChange(detail, e.target.value as StatutCandidature)}
                                            disabled={updateStatut.isPending}
                                            className="h-9 rounded-full border border-slate-200 px-3 text-sm text-navy-950 outline-none transition focus:border-brand-500"
                                        >
                                            {Object.entries(STATUT_LABEL).map(([value, label]) => (
                                                <option key={value} value={value}>{label}</option>
                                            ))}
                                        </select>
                                    </dd>
                                </div>
                            </div>
                            {detail.message && (
                                <div>
                                    <dt className="text-slate-500">Message</dt>
                                    <dd className="mt-1 whitespace-pre-line text-navy-950">{detail.message}</dd>
                                </div>
                            )}
                            <div>
                                <dt className="text-slate-500">Consentement</dt>
                                <dd className="text-slate-600">{formatDate(detail.consentAt)} · v{detail.consentVersion}</dd>
                            </div>
                        </dl>

                        <div className="mt-6">
                            <h3 className="text-sm font-semibold text-navy-950">Documents ({detail.documents.length})</h3>
                            <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200">
                                {detail.documents.map((document) => (
                                    <li key={document.id} className="flex items-center gap-3 px-4 py-3">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-medium text-navy-950">{document.originalName}</p>
                                            <p className="text-xs text-slate-500">{DOC_LABEL[document.type] ?? document.type} · {formatBytes(document.sizeBytes)}</p>
                                        </div>
                                        <button type="button" onClick={() => onDownload(detail.id, document)} className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 px-4 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none">
                                            <DownloadSimpleIcon size={16} aria-hidden="true" />
                                            Télécharger
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}