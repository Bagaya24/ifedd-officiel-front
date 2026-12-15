"use client";

import { useId, useState, type ReactNode, type SubmitEvent } from "react";
import { useAddComment, useArticleComments } from "@/hooks/use-articles";
import { getErrorMessage } from "@/lib/api/errors";
import { MAX_COMMENT_LENGTH, MAX_PSEUDO_LENGTH } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { commentCreateSchema } from "@/schemas/forms";
import type { ResourceId } from "@/types";

type FieldErrors = { pseudo?: string; content?: string };

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 aria-[invalid=true]:border-rose-400 motion-reduce:transition-none";

export function Comments({ articleId }: { readonly articleId: ResourceId }) {
    const { data: comments, isLoading, isError, refetch } = useArticleComments(articleId);
    const addComment = useAddComment(articleId);
    const formId = useId();

    const [pseudo, setPseudo] = useState("");
    const [content, setContent] = useState("");
    const [errors, setErrors] = useState<FieldErrors>({});
    const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);

    function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus(null);

        const parsed = commentCreateSchema.safeParse({ pseudo, content });
        if (!parsed.success) {
            const next: FieldErrors = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path[0];
                if ((key === "pseudo" || key === "content") && !next[key]) next[key] = issue.message;
            }
            setErrors(next);
            return;
        }

        setErrors({});
        addComment.mutate(parsed.data, {
            onSuccess: () => {
                setContent("");
                setStatus({ kind: "success", message: "Merci ! Votre commentaire a été publié." });
            },
            onError: (error) => setStatus({ kind: "error", message: getErrorMessage(error) }),
        });
    }

    const count = comments?.length ?? 0;
    let commentsContent: ReactNode;

    if (isLoading) {
        commentsContent = (
            <div aria-hidden="true" className="space-y-4">
                <div className="h-20 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none" />
                <div className="h-20 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none" />
            </div>
        );
    } else if (isError) {
        commentsContent = (
            <p className="text-slate-600">
                Impossible de charger les commentaires.{" "}
                <button type="button" onClick={() => refetch()} className="font-semibold text-brand-700 underline underline-offset-4">
                    Réessayer
                </button>
            </p>
        );
    } else if (count === 0) {
        commentsContent = <p className="text-slate-600">Soyez le premier à réagir à cet article.</p>;
    } else {
        commentsContent = (
            <ul className="divide-y divide-slate-200">
                {comments?.map((comment, index) => (
                    <li key={comment.id ?? index} className="flex gap-4 py-6 first:pt-0">
                        <span
                            aria-hidden="true"
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-base font-semibold text-brand-700"
                        >
                            {(comment.pseudo ?? "?").trim().charAt(0).toUpperCase() || "?"}
                        </span>
                        <div className="min-w-0">
                            <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-slate-500">
                                <span className="text-base font-semibold text-navy-950">{comment.pseudo ?? "Anonyme"}</span>
                                {comment.createdAt && (
                                    <time dateTime={comment.createdAt}>
                                        {formatDate(comment.createdAt, { day: "numeric", month: "short", year: "numeric" })}
                                    </time>
                                )}
                            </p>
                            <p className="mt-1.5 whitespace-pre-line wrap-break-word text-slate-700">{comment.content}</p>
                        </div>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <section aria-labelledby="comments-title" className="mx-auto mt-16 max-w-176 border-t border-slate-200 pt-12">
            <h2 id="comments-title" className="text-2xl font-semibold text-navy-950">
                Commentaires{comments ? ` (${count})` : ""}
            </h2>

            <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-4">
                <div>
                    <label htmlFor={`${formId}-pseudo`} className="text-sm font-medium text-navy-950">
                        Votre pseudo
                    </label>
                    <input
                        id={`${formId}-pseudo`}
                        value={pseudo}
                        onChange={(event) => setPseudo(event.target.value)}
                        maxLength={MAX_PSEUDO_LENGTH}
                        autoComplete="nickname"
                        aria-invalid={errors.pseudo ? true : undefined}
                        aria-describedby={errors.pseudo ? `${formId}-pseudo-error` : undefined}
                        className={`${fieldClass} mt-2 h-12`}
                    />
                    {errors.pseudo && (
                        <p id={`${formId}-pseudo-error`} className="mt-2 text-sm text-rose-600">
                            {errors.pseudo}
                        </p>
                    )}
                </div>

                <div>
                    <label htmlFor={`${formId}-content`} className="text-sm font-medium text-navy-950">
                        Votre commentaire
                    </label>
                    <textarea
                        id={`${formId}-content`}
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        maxLength={MAX_COMMENT_LENGTH}
                        rows={4}
                        aria-invalid={errors.content ? true : undefined}
                        aria-describedby={errors.content ? `${formId}-content-error` : undefined}
                        className={`${fieldClass} mt-2 resize-y py-3`}
                    />
                    <div className="mt-2 flex items-start justify-between gap-4 text-sm">
                        <p id={`${formId}-content-error`} className="text-rose-600">
                            {errors.content}
                        </p>
                        <p className="ml-auto shrink-0 tabular-nums text-slate-500">
                            {content.length} / {MAX_COMMENT_LENGTH}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <button
                        type="submit"
                        disabled={addComment.isPending}
                        className="inline-flex h-12 items-center rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none"
                    >
                        {addComment.isPending ? "Envoi…" : "Publier"}
                    </button>
                    <output
                    
                        className={`text-sm font-medium ${status?.kind === "error" ? "text-rose-600" : "text-emerald-700"}`}
                    >
                        {status?.message}
                    </output>
                </div>
            </form>

            <div className="mt-12">
                {commentsContent}
            </div>
        </section>
    );
}