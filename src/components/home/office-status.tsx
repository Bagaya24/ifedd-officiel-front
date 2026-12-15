"use client";

import { useSyncExternalStore } from "react";
import { getOfficeStatus } from "@/lib/office-hours";
import { cn } from "@/lib/cn";

function subscribe(callback: () => void) {
    const timer = setInterval(callback, 30_000);
    return () => clearInterval(timer);
}

/** Minute courante : valeur stable pendant 60 s, donc un re-rendu au plus par minute. */
const getMinute = () => Math.floor(Date.now() / 60_000);

/**
 * Indicateur « bureau ouvert / fermé », calculé dans le fuseau du bureau.
 * Au rendu serveur (et à l'hydratation) on affiche un état neutre : l'heure du visiteur
 * n'est connue que dans le navigateur.
 */
export function OfficeStatus() {
    const minute = useSyncExternalStore(subscribe, getMinute, () => null);
    const status = minute === null ? null : getOfficeStatus(new Date(minute * 60_000));

    return (
        <p className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 py-2.5 pl-4 pr-5 text-sm text-white backdrop-blur-md">
            <span className="relative flex size-2.5" aria-hidden="true">
                {status?.isOpen && (
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                )}
                <span
                    className={cn(
                        "relative inline-flex size-2.5 rounded-full",
                        status?.isOpen ? "bg-emerald-400" : "bg-white/50",
                    )}
                />
            </span>
            <span className="font-semibold">{status?.label ?? "Horaires du bureau"}</span>
            {status?.detail && <span className="text-white/75">{status.detail}</span>}
        </p>
    );
}