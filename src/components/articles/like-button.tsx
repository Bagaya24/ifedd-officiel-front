"use client";

import { HeartIcon } from "@phosphor-icons/react/dist/ssr";
import { useArticleLike } from "@/hooks/use-articles";
import { cn } from "@/lib/cn";
import type { ResourceId } from "@/types";

export function LikeButton({ articleId }: { readonly articleId: ResourceId }) {
    const like = useArticleLike(articleId);

    return (
        <button
            type="button"
            onClick={like.toggle}
            disabled={like.isPending}
            aria-pressed={like.isLiked}
            className="inline-flex h-12 items-center gap-3 rounded-full border border-slate-200 px-5 text-base font-semibold text-navy-950 transition-colors hover:border-rose-300 hover:text-rose-600 disabled:opacity-70 aria-pressed:border-rose-200 aria-pressed:bg-rose-50 aria-pressed:text-rose-600 motion-reduce:transition-none"
        >
            <HeartIcon
                size={22}
                weight={like.isLiked ? "fill" : "regular"}
                aria-hidden="true"
                className={cn(like.isLiked && "like-pop")}
            />
            <span>{like.isLiked ? "Vous aimez" : "J’aime"}</span>
            <span className="text-sm font-medium tabular-nums opacity-70">
                <span className="sr-only">{like.count > 1 ? "Mentions j’aime : " : "Mention j’aime : "}</span>
                {like.count}
            </span>
        </button>
    );
}