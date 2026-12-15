"use client";

import Image from "next/image";
import { ArrowLeftIcon, ArrowRightIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export interface GalleryPhoto {
    readonly id: string | number;
    readonly src: string;
    readonly legend: string;
}

/**
 * Motif de 10 tuiles (16 cellules) répété sur toute la galerie : B = grande (2×2), T = haute,
 * W = large, S = simple. Trouvé par simulation : il remplit SANS AUCUN TROU une grille de 2 ou de
 * 4 colonnes. `grid-flow-dense` comble le reste ; les positions ne dépendent que de l'index, donc
 * afficher plus de photos ne déplace pas les précédentes.
 */
const PATTERN = "BSSTSSTSSW";
const SPAN_CLASSES: Record<string, string> = {
    B: "col-span-2 row-span-2",
    T: "row-span-2",
    W: "col-span-2",
    S: "",
};

/** Photos affichées au départ, puis ajoutées à chaque « Voir plus » : toujours des cycles complets. */
const STEP = PATTERN.length * 2;

/** Seuls les cycles complets reçoivent des tuiles spéciales : la dernière rangée reste simple. */
function spanFor(index: number, total: number): string {
    const fullCyclesEnd = Math.floor(total / PATTERN.length) * PATTERN.length;
    if (index >= fullCyclesEnd) return "";
    return SPAN_CLASSES[PATTERN.charAt(index % PATTERN.length)] ?? "";
}

function Lightbox({
    photos,
    index,
    onIndexChange,
    onClose,
}: {
    readonly photos: readonly GalleryPhoto[];
    readonly index: number;
    readonly onIndexChange: (index: number) => void;
    readonly onClose: () => void;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const swipeStart = useRef<number | null>(null);
    const photo = photos[index];
    const count = photos.length;

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const opener = document.activeElement as HTMLElement | null;
        if (!dialog.open) dialog.showModal(); // piège le focus et ferme avec Échap
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "";
            opener?.focus?.(); // rend le focus à la tuile qui a ouvert la visionneuse
        };
    }, []);

    if (!photo) return null;

    const go = (step: number) => onIndexChange((index + step + count) % count);
    const close = () => dialogRef.current?.close();

    const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(-1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            go(1);
        }
    };
    const onPointerDown = (event: PointerEvent) => {
        swipeStart.current = event.clientX;
    };
    const onPointerUp = (event: PointerEvent) => {
        if (swipeStart.current === null) return;
        const distance = event.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(distance) > 50) go(distance > 0 ? -1 : 1);
    };

    const controlClass =
        "inline-flex size-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 motion-reduce:transition-none";

    return (
        <dialog
            ref={dialogRef}
            aria-label="Visionneuse de photos"
            onClose={onClose}
            onKeyDown={onKeyDown}
            className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-navy-950/95 backdrop:backdrop-blur-sm [&_*:focus-visible]:outline-sun"
        >
            <div
                className="flex h-full flex-col"
                onClick={(event) => event.target === event.currentTarget && close()}
            >
                <div className="flex items-center justify-between p-4 sm:px-6">
                    <p aria-live="polite" className="text-sm font-medium tabular-nums text-white/80">
                        Photo {index + 1} sur {count}
                    </p>
                    <button type="button" onClick={close} aria-label="Fermer la visionneuse" className={controlClass}>
                        <XIcon size={22} aria-hidden="true" />
                    </button>
                </div>

                <div
                    className="relative min-h-0 flex-1 touch-pan-y select-none px-4 sm:px-24"
                    onClick={(event) => event.target === event.currentTarget && close()}
                    onPointerDown={onPointerDown}
                    onPointerUp={onPointerUp}
                    onPointerCancel={() => (swipeStart.current = null)}
                >
                    <div className="relative size-full">
                        <Image
                            key={photo.id}
                            src={photo.src}
                            alt={photo.legend || "Photo de la galerie de l’IFEDD"}
                            fill
                            sizes="100vw"
                            draggable={false}
                            className="object-contain"
                        />
                    </div>
                    {count > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={() => go(-1)}
                                aria-label="Photo précédente"
                                className={`${controlClass} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}
                            >
                                <ArrowLeftIcon size={22} aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={() => go(1)}
                                aria-label="Photo suivante"
                                className={`${controlClass} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}
                            >
                                <ArrowRightIcon size={22} aria-hidden="true" />
                            </button>
                        </>
                    )}
                </div>

                <p className="min-h-16 px-6 py-5 text-center text-base text-white/90 sm:text-lg">{photo.legend}</p>
            </div>
        </dialog>
    );
}

/** Galerie : grille « bento » de tuiles, visionneuse plein écran, affichage progressif. */
export function GalleryGrid({ photos }: { readonly photos: readonly GalleryPhoto[] }) {
    const [visible, setVisible] = useState(STEP);
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const shown = photos.slice(0, visible);
    const remaining = photos.length - shown.length;

    return (
        <>
            <ul className="grid auto-rows-38 grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-48 sm:gap-4 lg:auto-rows-52 lg:grid-cols-4">
                {shown.map((photo, index) => (
                    <li key={photo.id} className={spanFor(index, photos.length)}>
                        <button
                            type="button"
                            onClick={() => setOpenIndex(index)}
                            aria-label={"Agrandir la photo" + (photo.legend ? " : " + photo.legend : "")}
                            className="group relative block size-full overflow-hidden rounded-2xl bg-slate-100 md:rounded-3xl"
                        >
                            <Image
                                src={photo.src}
                                alt=""
                                fill
                                sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
                                className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                            />
                            {photo.legend && (
                                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy-950/85 to-transparent p-4 pt-14 text-left text-sm font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
                                    <span className="line-clamp-2">{photo.legend}</span>
                                </span>
                            )}
                        </button>
                    </li>
                ))}
            </ul>

            <div className="mt-12 flex flex-col items-center gap-4">
                <output className="text-sm text-slate-600">
                    {shown.length} {shown.length > 1 ? "photos affichées" : "photo affichée"} sur {photos.length}
                </output>
                {remaining > 0 && (
                    <button
                        type="button"
                        onClick={() => setVisible((value) => value + STEP)}
                        className="inline-flex h-12 items-center rounded-full border border-navy-900/20 px-7 text-base font-semibold text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none"
                    >
                        Voir plus de photos
                    </button>
                )}
            </div>

            {openIndex !== null && (
                <Lightbox
                    photos={photos}
                    index={openIndex}
                    onIndexChange={setOpenIndex}
                    onClose={() => setOpenIndex(null)}
                />
            )}
        </>
    );
}