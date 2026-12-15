import Link from "next/link";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { routes } from "@/lib/route";

/** Recherche par titre : simple formulaire GET, il fonctionne sans JavaScript. */
export function SearchForm({ defaultValue }: { readonly defaultValue: string }) {
    return (
        <form role="search" action={routes.articles} method="get" className="relative max-w-xl">
            <label htmlFor="article-search" className="sr-only">
                Rechercher un article par titre
            </label>
            <MagnifyingGlassIcon
                size={20}
                aria-hidden="true"
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
                id="article-search"
                name="q"
                type="search"
                defaultValue={defaultValue}
                placeholder="Rechercher un article"
                autoComplete="off"
                maxLength={100}
                className="h-14 w-full rounded-full border border-slate-200 bg-white pl-14 pr-32 text-base text-navy-950 shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none sm:pr-36 [&::-webkit-search-cancel-button]:hidden"
            />
            {defaultValue && (
                <Link
                    href={routes.articles}
                    aria-label="Effacer la recherche"
                    className="absolute right-26 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-950 sm:right-30"
                >
                    <XIcon size={16} weight="bold" aria-hidden="true" />
                </Link>
            )}
            <button
                type="submit"
                className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-full bg-navy-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 motion-reduce:transition-none"
            >
                Rechercher
            </button>
        </form>
    );
}