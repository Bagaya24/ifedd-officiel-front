"use client";

import Image from "next/image";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react/dist/ssr";
import { useState, type CSSProperties } from "react";

export interface PartnerLogo {
    id: string | number;
    name: string;
    src: string;
}

/** En dessous, un défilement n'a pas de sens (le même logo reviendrait sans cesse) : rangée fixe. */
const MIN_PARTNERS_TO_SCROLL = 4;
/** À partir de ce nombre, deux rangées qui défilent en sens inverse. */
const MIN_PARTNERS_FOR_TWO_ROWS = 8;
/** Éléments par moitié de bande : assez pour couvrir un écran 4K (20 × 192 px) sans trou. */
const MIN_ITEMS_PER_HALF = 20;
const SECONDS_PER_ITEM = 3.2;

function Logo({ partner, decorative, colored }: { readonly partner: PartnerLogo; readonly decorative: boolean; readonly colored?: boolean }) {
    return (
        <span className="relative block h-14 w-36">
            <Image
                src={partner.src}
                alt={decorative ? "" : partner.name}
                fill
                sizes="144px"
                draggable={false}
                className={
                    colored
                        ? "object-contain"
                        : "object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0 motion-reduce:transition-none"
                }
            />
        </span>
    );
}

/**
 * Une bande : la liste est répétée pour remplir une moitié, puis la moitié est dupliquée ; la bande
 * glisse de −50 % en boucle (CSS pur). Seuls les logos d'origine sont lus par les lecteurs d'écran.
 */
function MarqueeRow({
    partners,
    direction,
    paused,
}: {
    readonly partners: readonly PartnerLogo[];
    readonly direction: "left" | "right";
    readonly paused: boolean;
}) {
    const copies = Math.max(1, Math.ceil(MIN_ITEMS_PER_HALF / partners.length));
    const half = Array.from({ length: copies }, () => partners).flat();
    const items = [...half, ...half];

    return (
        <div
            data-paused={paused}
            className="marquee overflow-hidden mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        >
            <ul
                data-direction={direction}
                className="marquee-track"
                style={{ "--marquee-duration": `${half.length * SECONDS_PER_ITEM}s` } as CSSProperties}
            >
                {items.map((partner, index) => {
                    const isOriginal = index < partners.length;
                    return (
                        <li
                            key={index}
                            aria-hidden={isOriginal ? undefined : true}
                            className={`group flex shrink-0 items-center justify-center px-6 ${isOriginal ? "" : "marquee-dup"}`}
                        >
                            <Logo partner={partner} decorative={!isOriginal} />
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export function PartnersMarquee({ partners }: { readonly partners: readonly PartnerLogo[] }) {
    const [paused, setPaused] = useState(false);

    if (partners.length < MIN_PARTNERS_TO_SCROLL) {
        return (
            <ul className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-14 gap-y-8 px-5">
                {partners.map((partner, index) => (
                    <li key={index} className="group">
                        <Logo partner={partner} decorative={false} colored />
                    </li>
                ))}
            </ul>
        );
    }

    const rows =
        partners.length >= MIN_PARTNERS_FOR_TWO_ROWS
            ? [partners.filter((_, index) => index % 2 === 0), partners.filter((_, index) => index % 2 === 1)]
            : [partners];

    return (
        <div>
            <div className="flex flex-col gap-6">
                {rows.map((row, index) => (
                    <MarqueeRow key={index} partners={row} direction={index % 2 === 0 ? "left" : "right"} paused={paused} />
                ))}
            </div>

            {/* Contrôle de lecture : un défilement automatique doit pouvoir être arrêté. */}
            <div className="mt-8 flex justify-center motion-reduce:hidden">
                <button
                    type="button"
                    onClick={() => setPaused((value) => !value)}
                    aria-pressed={paused}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 px-5 text-sm font-medium text-slate-700 transition-colors hover:border-navy-950 hover:text-navy-950 motion-reduce:transition-none"
                >
                    {paused ? <PlayIcon size={16} weight="fill" aria-hidden="true" /> : <PauseIcon size={16} weight="fill" aria-hidden="true" />}
                    {paused ? "Reprendre le défilement" : "Mettre en pause le défilement"}
                </button>
            </div>
        </div>
    );
}