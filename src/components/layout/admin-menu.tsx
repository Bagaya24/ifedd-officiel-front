"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { CaretDownIcon, UserCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { adminNav } from "@/config/site";
import { useDismiss } from "@/hooks/use-dismiss";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";
import { AuthButton } from "./auth-button";
import { adminIcons } from "./icons";

/** Menu « Publications » de l'administrateur connecté (ouverture au clic, pas seulement au survol). */
export function AdminMenu() {
    const pathname = usePathname();
    const { data: session } = useSession();
    const containerRef = useRef<HTMLDivElement>(null);

    const [open, setOpen] = useState(false);
    // Referme le menu quand la page change (réinitialisation d'état pendant le rendu, sans effet).
    const [lastPathname, setLastPathname] = useState(pathname);
    if (lastPathname !== pathname) {
        setLastPathname(pathname);
        setOpen(false);
    }

    const close = useCallback(() => setOpen(false), []);
    useDismiss(open, close, containerRef);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                aria-expanded={open}
                aria-controls="menu-publications"
                onClick={() => setOpen((value) => !value)}
                className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-900/5"
            >
                <UserCircleIcon size={22} weight="duotone" className="text-brand-600" aria-hidden="true" />
                Publications
                <CaretDownIcon
                    size={14}
                    weight="bold"
                    aria-hidden="true"
                    className={cn("transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
                />
            </button>

            {open && (
                <div
                    id="menu-publications"
                    className="absolute right-0 top-full z-10 mt-3 w-64 rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/10"
                >
                    <p className="px-3 pb-1 pt-2 text-xs text-slate-500">
                        Connecté : {session?.username ?? "administrateur"}
                    </p>
                    <ul>
                        {adminNav.map((item) => {
                            const Icon = adminIcons[item.key];
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                                    >
                                        <Icon size={20} aria-hidden="true" />
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="mt-1 border-t border-slate-100 pt-1">
                        <AuthButton variant="menu" />
                    </div>
                </div>
            )}
        </div>
    );
}