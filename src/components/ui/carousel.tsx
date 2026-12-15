"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

interface CarouselProps {
  /** Nom accessible de la liste (« Projets en cours »). */
  readonly label: string;
  /** Éléments `<li>`, avec leur largeur (`shrink-0`) et `snap-start`. */
  readonly children: ReactNode;
  /** `dots` : un point par élément (un élément par vue). `progress` : ligne de progression. */
  readonly indicator?: "dots" | "progress";
  readonly tone?: "light" | "dark";
  /** Classes de la liste, notamment l'espacement (`gap-5`). */
  readonly listClassName?: string;
}

interface ScrollState {
  readonly canPrev: boolean;
  readonly canNext: boolean;
  /** Élément le plus proche du bord gauche. */
  readonly index: number;
  /** Position de défilement, de 0 à 1. */
  readonly progress: number;
  /** Part du contenu visible, de 0 à 1. */
  readonly visible: number;
}

const INITIAL: ScrollState = { canPrev: false, canNext: false, index: 0, progress: 0, visible: 1 };

const tones = {
  light: {
    button:
      "border-navy-900/20 text-navy-900 hover:bg-navy-950 hover:text-white hover:border-navy-950",
    track: "bg-navy-900/15",
    thumb: "bg-navy-900",
    dot: "bg-navy-900/25",
    dotActive: "bg-navy-900",
  },
  dark: {
    button: "border-white/25 text-white hover:bg-white/10",
    track: "bg-white/20",
    thumb: "bg-sun",
    dot: "bg-white/30",
    dotActive: "bg-sun",
  },
} as const;

/**
 * Carrousel à défilement natif (`scroll-snap`) : tactile, clavier (liste focalisable) et boutons.
 * Pas de lecture automatique. Les contrôles se masquent (sans décaler la page) quand tout tient à l'écran.
 */
export function Carousel({
  label,
  children,
  indicator = "progress",
  tone = "light",
  listClassName,
}: CarouselProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [state, setState] = useState<ScrollState>(INITIAL);
  const count = Children.count(children);
  const colors = tones[tone];

  /** Largeur d'un pas : un élément + l'espacement. */
  const getStep = useCallback((list: HTMLUListElement) => {
    const first = list.firstElementChild as HTMLElement | null;
    const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
    return first ? first.offsetWidth + gap : list.clientWidth;
  }, []);

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const max = list.scrollWidth - list.clientWidth;
    const step = getStep(list);
    const next: ScrollState = {
      canPrev: list.scrollLeft > 4,
      canNext: list.scrollLeft < max - 4,
      index: step > 0 ? Math.round(list.scrollLeft / step) : 0,
      progress: max > 0 ? Math.min(1, Math.max(0, list.scrollLeft / max)) : 0,
      visible: list.scrollWidth > 0 ? Math.min(1, list.clientWidth / list.scrollWidth) : 1,
    };
    setState((previous) =>
      previous.canPrev === next.canPrev &&
      previous.canNext === next.canNext &&
      previous.index === next.index &&
      Math.abs(previous.progress - next.progress) < 0.004 &&
      Math.abs(previous.visible - next.visible) < 0.004
        ? previous
        : next,
    );
  }, [getStep]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    let frame = 0;
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
      }
    };
    list.addEventListener("scroll", schedule, { passive: true });
    // Le premier appel de ResizeObserver fournit la mesure initiale.
    const observer = new ResizeObserver(schedule);
    observer.observe(list);

    return () => {
      list.removeEventListener("scroll", schedule);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [measure]);

  const scrollToPosition = (left: number) => {
    const list = listRef.current;
    if (!list) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const scrollByStep = (direction: 1 | -1) => {
    const list = listRef.current;
    if (list) scrollToPosition(list.scrollLeft + direction * getStep(list));
  };

  const scrollToIndex = (index: number) => {
    const list = listRef.current;
    if (list) scrollToPosition(index * getStep(list));
  };

  const scrollable = state.canPrev || state.canNext;
  const buttonClass = cn(
    "inline-flex size-12 items-center justify-center rounded-full border transition-colors disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none",
    colors.button,
  );

  return (
    <div>
      <ul
        ref={listRef}
        tabIndex={0}
        aria-label={label}
        className={cn(
          // `relative` : confine les éléments `sr-only` (position absolue) des cartes, sinon ils agrandissent la page.
          "relative flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] focus-visible:rounded-2xl [&::-webkit-scrollbar]:hidden",
          listClassName,
        )}
      >
        {children}
      </ul>

      {/* Réservé même quand il est masqué : pas de saut de mise en page au chargement. */}
      <div
        className={cn("mt-8 flex items-center justify-between gap-6", !scrollable && "invisible")}
        aria-hidden={!scrollable}
      >
        {indicator === "dots" ? (
          <div className="flex items-center gap-2">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type="button"
                tabIndex={scrollable ? 0 : -1}
                aria-label={`Aller à l’élément ${i + 1} sur ${count}`}
                aria-current={i === state.index ? "true" : undefined}
                onClick={() => scrollToIndex(i)}
                className="group flex h-6 items-center"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none",
                    i === state.index ? cn("w-8", colors.dotActive) : cn("w-3 group-hover:w-5", colors.dot),
                  )}
                />
              </button>
            ))}
          </div>
        ) : (
          <div aria-hidden="true" className={cn("relative h-0.5 w-40 overflow-hidden rounded-full", colors.track)}>
            <div
              className={cn("absolute inset-y-0 left-0 rounded-full", colors.thumb)}
              style={{
                width: `${state.visible * 100}%`,
                transform: `translateX(${state.visible > 0 ? state.progress * (1 / state.visible - 1) * 100 : 0}%)`,
              }}
            />
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            tabIndex={scrollable ? 0 : -1}
            onClick={() => scrollByStep(-1)}
            disabled={!state.canPrev}
            aria-label="Précédent"
            className={buttonClass}
          >
            <ArrowLeftIcon size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            tabIndex={scrollable ? 0 : -1}
            onClick={() => scrollByStep(1)}
            disabled={!state.canNext}
            aria-label="Suivant"
            className={buttonClass}
          >
            <ArrowRightIcon size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}