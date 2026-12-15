"use client";

import Link from "next/link";
import { useEffect } from "react";
import { adminNav, mainNav } from "@/config/site";
import { cn } from "@/lib/cn";
import { AuthButton } from "./auth-button";
import { adminIcons } from "./icons";
import { NavLink } from "./nav-link";

interface MobileMenuProps {
    readonly open: boolean;
    readonly isAdmin: boolean;
    readonly onClose: () => void;
}

/** Panneau de navigation mobile et tablette, ancré sous la pilule du header. */
export function MobileMenu({ open, isAdmin, onClose }: MobileMenuProps) {
    // Bloque le défilement de la page tant que le menu est ouvert.
    useEffect(() => {
        if (!open) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [open]);

    return (
        <>
            <div
                aria-hidden="true"
                onClick={onClose}
                className={cn(
                    "fixed inset-0 -z-10 bg-slate-950/30 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none lg:hidden",
                    open ? "opacity-100" : "pointer-events-none opacity-0",
                )}
            />

            <div className="pointer-events-none absolute inset-x-0 top-full px-3 pt-1 sm:px-4 lg:hidden">
                <div
                    id="menu-mobile"
                    className={cn(
                        "pointer-events-auto mx-auto max-h-[calc(100dvh-6.5rem)] max-w-6xl overflow-y-auto overscroll-contain rounded-4xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/10 transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none",
                        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
                    )}
                >
                    <nav aria-label="Navigation mobile">
                        <ul className="flex flex-col gap-1">
                            {mainNav.map((item) => (
                                <li key={item.href}>
                                    <NavLink item={item} variant="mobile" />
                                </li>
                            ))}
                        </ul>

                        {isAdmin && (
                            <div className="mt-3 border-t border-slate-100 pt-3">
                                <p className="px-4 pb-1 text-sm font-medium text-slate-500">Publications</p>
                                <ul className="flex flex-col gap-1">
                                    {adminNav.map((item) => {
                                        const Icon = adminIcons[item.key];
                                        return (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    className="flex min-h-12 items-center gap-3 rounded-2xl px-4 text-base font-medium text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                                                >
                                                    <Icon size={20} aria-hidden="true" />
                                                    {item.label}
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </nav>

                    <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
                        <a
                            href="#contact"
                            onClick={onClose}
                            className="inline-flex h-12 items-center justify-center rounded-full bg-brand-600 px-6 text-base font-medium text-white transition-colors hover:bg-brand-700"
                        >
                            Nous contacter
                        </a>
                        <AuthButton variant="menu" />
                    </div>
                </div>
            </div>
        </>
    );
}