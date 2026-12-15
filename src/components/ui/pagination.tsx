import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { getPageItems } from "@/lib/pagination";

interface PaginationProps {
   readonly page: number;
   readonly totalPages: number;
    /** URL d'une page donnée (conserve la recherche en cours). */
    readonly hrefFor: (page: number) => string;
}

const base =
    "inline-flex size-11 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold transition-colors motion-reduce:transition-none";

function StepLink({ href, label, children }: { readonly href: string | null; readonly label: string; readonly children: ReactNode }) {
    if (!href) {
        return (
            <span aria-disabled="true" aria-label={label} className={`${base} text-slate-400 opacity-50`}>
                {children}
            </span>
        );
    }
    return (
        <Link href={href} aria-label={label} className={`${base} text-navy-950 hover:border-navy-950 hover:bg-navy-950 hover:text-white`}>
            {children}
        </Link>
    );
}

/** Pagination par liens (fonctionne sans JavaScript). Masquée s'il n'y a qu'une page. */
export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
    if (totalPages <= 1) return null;

    return (
        <nav aria-label="Pagination" className="mt-16 flex items-center justify-center gap-2 md:mt-20">
            <StepLink href={page > 1 ? hrefFor(page - 1) : null} label="Page précédente">
                <ArrowLeftIcon size={18} aria-hidden="true" />
            </StepLink>

            {/* Petit écran : texte compact (les numéros ne tiennent pas) */}
            <p className="min-w-28 px-2 text-center text-sm font-medium text-slate-600 sm:hidden">
                Page {page} sur {totalPages}
            </p>

            <ul className="hidden items-center gap-1.5 sm:flex">
                {getPageItems(page, totalPages).map((item) =>
                    item === "ellipsis" ? (
                        <li key={`gap-${item}`} aria-hidden="true" className="px-1 text-slate-400">
                            …
                        </li>
                    ) : (
                        <li key={item}>
                            <Link
                                href={hrefFor(item)}
                                aria-label={`Page ${item}`}
                                aria-current={item === page ? "page" : undefined}
                                className={`${base} text-navy-950 hover:border-navy-950 aria-[current=page]:border-navy-950 aria-[current=page]:bg-navy-950 aria-[current=page]:text-white`}
                            >
                                {item}
                            </Link>
                        </li>
                    ),
                )}
            </ul>

            <StepLink href={page < totalPages ? hrefFor(page + 1) : null} label="Page suivante">
                <ArrowRightIcon size={18} aria-hidden="true" />
            </StepLink>
        </nav>
    );
}