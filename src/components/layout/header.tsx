"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { ListIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { mainNav } from "@/config/site";
import { useDismiss } from "@/hooks/use-dismiss";
import { useScrolled } from "@/hooks/use-scrolled";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { AdminMenu } from "./admin-menu";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

/**
 * Header « pilule » flottant. Sticky : il occupe sa place dans le flux (pas de padding à
 * compenser) et passe au-dessus du contenu au défilement.
 */
export function Header() {
    const pathname = usePathname();
    const scrolled = useScrolled(8);
    const { data: session } = useSession();
    const isAdmin = session?.isAuthenticated === true;
    const toggleRef = useRef<HTMLButtonElement>(null);

    const [menuOpen, setMenuOpen] = useState(false);
    // Referme le menu quand la page change (réinitialisation d'état pendant le rendu, sans effet).
    const [lastPathname, setLastPathname] = useState(pathname);
    if (lastPathname !== pathname) {
        setLastPathname(pathname);
        setMenuOpen(false);
    }

    const closeMenu = useCallback(() => setMenuOpen(false), []);
    const closeAndRestoreFocus = useCallback(() => {
        setMenuOpen(false);
        toggleRef.current?.focus();
    }, []);
    useDismiss(menuOpen, closeAndRestoreFocus);

    return (
        <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-4">
            <div
                className={cn(
                    "pointer-events-auto relative mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-full border border-slate-200/70 pl-5 pr-2 backdrop-blur-xl transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none",
                    scrolled || menuOpen
                        ? "bg-white/90 shadow-lg shadow-slate-900/5"
                        : "bg-white/60 shadow-none",
                )}
            >
                <Link href="/" aria-label="IFEDD, retour à l'accueil" className="rounded-lg">
                    <Logo alt="IFEDD" className="w-28 sm:w-32" sizes="128px" />
                </Link>

                <nav
                    aria-label="Navigation principale"
                    className="absolute left-1/2 hidden -translate-x-1/2 lg:block"
                >
                    <ul className="flex items-center gap-1">
                        {mainNav.map((item) => (
                            <li key={item.href}>
                                <NavLink item={item} variant="desktop" />
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="flex items-center gap-1 sm:gap-2">
                    {isAdmin && (
                        <div className="hidden lg:block">
                            <AdminMenu />
                        </div>
                    )}

                    <a
                        href="#contact"
                        className="hidden h-10 items-center rounded-full bg-brand-600 px-5 text-sm font-medium text-white transition-colors hover:bg-brand-700 sm:inline-flex"
                    >
                        Nous contacter
                    </a>

                    <button
                        ref={toggleRef}
                        type="button"
                        aria-expanded={menuOpen}
                        aria-controls="menu-mobile"
                        aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                        onClick={() => setMenuOpen((value) => !value)}
                        className="inline-flex size-11 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-900/5 lg:hidden"
                    >
                        {menuOpen ? <XIcon size={22} aria-hidden="true" /> : <ListIcon size={22} aria-hidden="true" />}
                    </button>
                </div>
            </div>

            <MobileMenu open={menuOpen} isAdmin={isAdmin} onClose={closeMenu} />
        </header>
    );
}