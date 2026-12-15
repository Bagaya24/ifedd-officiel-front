"use client";

import { useEffect, useRef, useState } from "react";
import type { InterventionAxis } from "@/config/home";
import { axisIcons } from "./icons";

/** Mélange une couleur avec du blanc : fonds doux, sans perdre la teinte de l'axe. */
const tint = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, white)`;

/**
 * Axes d'intervention : une liste typographique dont l'élément au centre de l'écran est
 * « actif ». Sur grand écran, une scène collée à gauche change d'icône, de halo et de teinte ;
 * sur mobile, chaque ligne garde sa pastille d'icône. Chaque axe conserve sa couleur.
 */
export function AxesShowcase({ axes }: { readonly axes: readonly InterventionAxis[] }) {
    const [active, setActive] = useState(0);
    const listRef = useRef<HTMLOListElement>(null);

    useEffect(() => {
        const list = listRef.current;
        if (!list) return;

        // Bande de détection étroite, centrée verticalement dans l'écran.
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    const index = Number.parseInt(entry.target.getAttribute("data-index") ?? "", 10);
                    if (Number.isFinite(index)) setActive(index);
                }
            },
            { rootMargin: "-45% 0px -45% 0px" },
        );
        list.querySelectorAll("[data-index]").forEach((item) => observer.observe(item));
        return () => observer.disconnect();
    }, []);

    const current = axes[active] ?? axes[0];
    if (!current) return null;

    return (
        <section aria-labelledby="axes-title" className="relative isolate">
            {/* Atmosphère : la teinte de la section suit l'axe actif, avec des bords qui se fondent. */}
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 transition-colors duration-700 mask-[linear-gradient(to_bottom,transparent,black_10rem,black_calc(100%-8rem),transparent)] motion-reduce:transition-none"
                style={{ backgroundColor: tint(current.color, 8) }}
            />

            <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
                <div className="max-w-2xl">
                    <h2
                        id="axes-title"
                        className="text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-tight text-navy-950"
                    >
                        Nos axes d’intervention
                    </h2>
                    <p className="mt-4 text-lg text-slate-600">
                        Les domaines dans lesquels l’IFEDD agit auprès des communautés.
                    </p>
                </div>

                <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
                    {/* Scène collée (écrans larges) : purement décorative, la liste porte le contenu. */}
                    <div aria-hidden="true" className="hidden lg:col-span-5 lg:block">
                        <div className="sticky top-28 flex h-[min(34rem,calc(100svh-9rem))] items-center justify-center">
                            <div className="relative size-88 xl:size-104">
                                <div
                                    className="absolute inset-0 rounded-full opacity-30 blur-3xl transition-colors duration-700 motion-reduce:transition-none"
                                    style={{ backgroundColor: current.color }}
                                />
                                <div
                                    className="badge-spin-slow absolute inset-2 rounded-full border-2 border-dashed transition-colors duration-700 motion-reduce:transition-none"
                                    style={{ borderColor: current.color }}
                                />
                                <div
                                    className="absolute inset-[14%] rounded-full transition-[background-color,box-shadow] duration-700 motion-reduce:transition-none"
                                    style={{
                                        backgroundColor: tint(current.color, 16),
                                        boxShadow: `inset 0 0 0 2px ${current.color}`,
                                        color: current.ink,
                                    }}
                                >
                                    {axes.map((axis, i) => {
                                        const Icon = axisIcons[axis.icon];
                                        const isActive = i === active;
                                        return (
                                            <div
                                                key={axis.title}
                                                className="absolute inset-0 grid place-items-center transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none"
                                                style={{
                                                    opacity: isActive ? 1 : 0,
                                                    transform: isActive ? "scale(1) rotate(0deg)" : "scale(0.85) rotate(-8deg)",
                                                    color: axis.ink,
                                                }}
                                            >
                                                <Icon size="42%" weight="duotone" aria-hidden="true" />
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Progression */}
                                <div className="absolute -left-8 top-1/2 flex -translate-y-1/2 flex-col gap-2">
                                    {axes.map((axis, i) => (
                                        <span
                                            key={axis.title}
                                            className="w-1.5 rounded-full transition-[height,background-color] duration-500 motion-reduce:transition-none"
                                            style={{
                                                height: i === active ? "1.5rem" : "0.5rem",
                                                backgroundColor: i === active ? axis.color : "var(--color-slate-300)",
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Liste */}
                    <ol ref={listRef} className="lg:col-span-7 lg:pb-[24svh] lg:pt-[6svh]">
                        {axes.map((axis, i) => {
                            const Icon = axisIcons[axis.icon];
                            const isActive = i === active;
                            return (
                                <li
                                    key={axis.title}
                                    data-index={i}
                                    className="flex items-center gap-4 py-4 sm:gap-5 lg:py-8"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-500 motion-reduce:transition-none lg:hidden"
                                        style={{ backgroundColor: tint(axis.color, isActive ? 24 : 12), color: axis.ink }}
                                    >
                                        <Icon size={24} weight="duotone" aria-hidden="true" />
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="hidden size-3 shrink-0 rounded-full transition-transform duration-500 motion-reduce:transition-none lg:block"
                                        style={{ backgroundColor: axis.color, transform: isActive ? "scale(1)" : "scale(0)" }}
                                    />
                                    <h3
                                        className="text-[clamp(1.5rem,3.2vw,2.9rem)] font-semibold leading-[1.1] tracking-tight transition-[color,transform] duration-500 motion-reduce:transition-none"
                                        style={{
                                            color: isActive ? axis.ink : "var(--color-slate-500)",
                                            transform: isActive ? "translateX(0.5rem)" : "none",
                                        }}
                                    >
                                        {axis.title}
                                    </h3>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </div>
        </section>
    );
}