"use client";

import { type SubmitEvent, useState } from "react";
import {
    CheckCircleIcon,
    PencilSimpleIcon,
    PlusIcon,
    TrashIcon,
    WarningCircleIcon,
    XIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
    useArticles,
    useCreateArticle,
    useDeleteArticle,
    useUpdateArticle,
    useUploadArticleImage
} from "@/hooks/use-articles";
import { usePagination } from "@/hooks/use-pagination";
import { getErrorMessage } from "@/lib/api/errors";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { articleCreateSchema } from "@/schemas/forms";
import type { Article } from "@/types";
import { RichTextEditor } from "./rich-text-editor";

const PER_PAGE = 5;

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

type Status = { kind: "success" | "error"; text: string } | null;

export function ArticleAdmin() {
    const { data: articles, isLoading } = useArticles();
    const create = useCreateArticle();
    const update = useUpdateArticle();
    const remove = useDeleteArticle();
    const uploadImage = useUploadArticleImage();

    const [formKey, setFormKey] = useState(0);
    const [title, setTitle] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [content, setContent] = useState("");
    const [status, setStatus] = useState<Status>(null);

    const [editing, setEditing] = useState<Article | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editContent, setEditContent] = useState("");

    const page = usePagination(articles ?? [], PER_PAGE);

    function resetForm() {
        setTitle("");
        setImage(null);
        setImagePreview(null);
        setContent("");
        setFormKey((key) => key + 1); 
    }

    function onImageChange(file: File | undefined) {
        if (!file) return;
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
    }

    function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus(null);
        const parsed = articleCreateSchema.safeParse({ title, content, image });
        if (!parsed.success) {
            setStatus({ kind: "error", text: parsed.error.issues[0]?.message ?? "Formulaire invalide." });
            return;
        }
        create.mutate(parsed.data, {
            onSuccess: () => {
                setStatus({ kind: "success", text: "Article publié avec succès." });
                resetForm();
            },
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    function openEdit(article: Article) {
        setEditing(article);
        setEditTitle(article.title);
        setEditContent(article.content);
    }

    function onSubmitEdit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editing) return;
        setStatus(null);
        update.mutate(
            { id: editing.id, input: { title: editTitle, content: editContent } },
            {
                onSuccess: () => {
                    setEditing(null);
                    setStatus({ kind: "success", text: "Article modifié avec succès." });
                },
                onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
            },
        );
    }

    function onDelete(article: Article) {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet article ?")) return;
        remove.mutate(article.id, {
            onSuccess: () => setStatus({ kind: "success", text: "Article supprimé." }),
            onError: (error) => setStatus({ kind: "error", text: getErrorMessage(error) }),
        });
    }

    return (
        <div className="px-5 pb-24 pt-12 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Publier un article</h1>
                <p className="mt-2 text-slate-600">Rédigez et publiez un nouvel article.</p>

                {status && (
                    <div
                        role="status"
                        className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${
                            status.kind === "success"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-rose-200 bg-rose-50 text-rose-700"
                        }`}
                    >
                        {status.kind === "success" ? (
                            <CheckCircleIcon size={20} weight="duotone" aria-hidden="true" />
                        ) : (
                            <WarningCircleIcon size={20} weight="duotone" aria-hidden="true" />
                        )}
                        <span>{status.text}</span>
                    </div>
                )}

                {/* ---- Formulaire ---- */}
                <form onSubmit={onSubmit} noValidate className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="grid gap-6">
                        <div>
                            <label htmlFor="article-title" className="text-sm font-medium text-navy-950">
                                Titre de l’article
                            </label>
                            <input
                                id="article-title"
                                type="text"
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                maxLength={250}
                                placeholder="Entrez le titre…"
                                className={`${fieldClass} mt-2 h-12`}
                            />
                            <p className="mt-1.5 text-right text-xs tabular-nums text-slate-500">{title.length} / 250</p>
                        </div>

                        <div>
                            <span className="text-sm font-medium text-navy-950">Image principale</span>
                            <div className="mt-2 flex flex-wrap items-center gap-4">
                                <label className="inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-200 px-5 text-sm font-medium text-navy-950 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none">
                                    <PlusIcon size={16} weight="bold" aria-hidden="true" className="mr-2" />
                                    Choisir une image
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        className="sr-only"
                                        onChange={(event) => onImageChange(event.target.files?.[0])}
                                    />
                                </label>
                                {imagePreview && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={imagePreview} alt="Aperçu" className="h-20 w-32 rounded-xl border border-slate-200 object-cover" />
                                )}
                                {image && (
                                    <button
                                        type="button"
                                        onClick={() => { setImage(null); setImagePreview(null); }}
                                        className="text-sm font-medium text-slate-500 underline-offset-4 hover:text-navy-950 hover:underline"
                                    >
                                        Retirer
                                    </button>
                                )}
                            </div>
                        </div>

                        <div>
                            <span className="text-sm font-medium text-navy-950">Contenu de l’article</span>
                            <div className="mt-2">
                                <RichTextEditor 
                                key={formKey}
                                value={content} 
                                onChange={setContent}
                                onUploadImage={(file) => uploadImage.mutateAsync(file)}
                                 placeholder="Rédigez votre article…" />
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button
                            type="submit"
                            disabled={create.isPending}
                            className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none"
                        >
                            {create.isPending ? "Publication en cours…" : "Publier l’article"}
                        </button>
                    </div>
                </form>

                {/* ---- Liste ---- */}
                <section className="mt-16">
                    <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Articles publiés</h2>

                    {isLoading ? (
                        <p className="mt-4 text-slate-600">Chargement…</p>
                    ) : articles && articles.length === 0 ? (
                        <p className="mt-4 text-slate-600">Aucun article pour l’instant.</p>
                    ) : (
                        <>
                            <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Titre</th>
                                            <th className="px-5 py-3 font-medium">Date</th>
                                            <th className="px-5 py-3 font-medium">Auteur</th>
                                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {page.items.map((article) => {
                                            const thumbnail = fileUrl(article.image);
                                            return (
                                                <tr key={article.id} className="bg-white">
                                                    <td className="max-w-md px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            {thumbnail && (
                                                                // eslint-disable-next-line @next/next/no-img-element
                                                                <img src={thumbnail} alt="" className="h-10 w-14 shrink-0 rounded-lg border border-slate-200 object-cover" />
                                                            )}
                                                            <span className="line-clamp-2 font-medium text-navy-950">{article.title}</span>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(article.createdAt)}</td>
                                                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">{article.author ?? "—"}</td>
                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEdit(article)}
                                                                className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none"
                                                                aria-label={`Modifier « ${article.title} »`}
                                                            >
                                                                <PencilSimpleIcon size={16} aria-hidden="true" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => onDelete(article)}
                                                                disabled={remove.isPending}
                                                                className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 text-rose-600 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-60 motion-reduce:transition-none"
                                                                aria-label={`Supprimer « ${article.title} »`}
                                                            >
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
                                    <button
                                        type="button"
                                        onClick={page.previous}
                                        disabled={!page.hasPrevious}
                                        className="inline-flex h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-navy-950 transition-colors hover:border-navy-950 disabled:opacity-40 motion-reduce:transition-none"
                                    >
                                        Précédent
                                    </button>
                                    <span className="text-sm text-slate-600">Page {page.page} sur {page.totalPages}</span>
                                    <button
                                        type="button"
                                        onClick={page.next}
                                        disabled={!page.hasNext}
                                        className="inline-flex h-11 items-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-navy-950 transition-colors hover:border-navy-950 disabled:opacity-40 motion-reduce:transition-none"
                                    >
                                        Suivant
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>

            {/* ---- Modal d'édition ---- */}
            {editing && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
                    <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm" aria-hidden="true" onClick={() => setEditing(null)} />
                    <div className="relative z-10 mt-10 w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-navy-950">Modifier l’article</h2>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="inline-flex size-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-950 motion-reduce:transition-none"
                                aria-label="Fermer"
                            >
                                <XIcon size={18} aria-hidden="true" />
                            </button>
                        </div>

                        <form onSubmit={onSubmitEdit} noValidate className="mt-6 grid gap-6">
                            <div>
                                <label htmlFor="edit-title" className="text-sm font-medium text-navy-950">Titre</label>
                                <input
                                    id="edit-title"
                                    type="text"
                                    value={editTitle}
                                    onChange={(event) => setEditTitle(event.target.value)}
                                    maxLength={250}
                                    className={`${fieldClass} mt-2 h-12`}
                                />
                            </div>
                            <div>
                                <span className="text-sm font-medium text-navy-950">Contenu</span>
                                <div className="mt-2">
                                    <RichTextEditor 
                                    value={editContent} 
                                    onChange={setEditContent} 
                                    withImage={false}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="inline-flex h-12 items-center rounded-full border border-slate-200 px-6 text-base font-semibold text-navy-950 transition-colors hover:border-navy-950 motion-reduce:transition-none"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={update.isPending}
                                    className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none"
                                >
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