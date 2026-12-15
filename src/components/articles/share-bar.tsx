"use client";

import {
    CheckIcon,
    FacebookLogoIcon,
    LinkedinLogoIcon,
    LinkSimpleIcon,
    ShareNetworkIcon,
    WhatsappLogoIcon,
    XLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getShareTargets, type ShareTarget } from "@/lib/share";
import type { Icon } from "@phosphor-icons/react";

const icons: Record<ShareTarget["key"], Icon> = {
    whatsapp: WhatsappLogoIcon,
    facebook: FacebookLogoIcon,
    x: XLogoIcon,
    linkedin: LinkedinLogoIcon,
};

const buttonClass =
    "inline-flex size-11 items-center justify-center rounded-full border border-slate-200 text-navy-950 transition-colors hover:border-navy-950 hover:bg-navy-950 hover:text-white motion-reduce:transition-none";

const noopSubscribe = () => () => { };

/** Partage : feuille native sur mobile, réseaux sociaux, copie du lien. */
export function ShareBar({ url, title }: { readonly url: string; readonly title: string }) {
    const [copied, setCopied] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const canNativeShare = useSyncExternalStore(
        noopSubscribe,
        () => typeof navigator.share === "function",
        () => false,
    );

    useEffect(() => () => clearTimeout(timer.current), []);

    async function nativeShare() {
        try {
            await navigator.share({ title, url });
        } catch {
            // Partage annulé par l'utilisateur : rien à faire.
        }
    }

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(url);
        } catch {
            window.prompt("Copiez ce lien :", url); // contexte non sécurisé (http) : repli manuel
            return;
        }
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 2200);
    }

    return (
        <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-slate-600">Partager</p>
            <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-start">
                {canNativeShare && (
                    <button type="button" onClick={nativeShare} aria-label="Partager l’article" className={buttonClass}>
                        <ShareNetworkIcon size={20} aria-hidden="true" />
                    </button>
                )}
                {getShareTargets(url, title).map((target) => {
                    const TargetIcon = icons[target.key];
                    return (
                        <a
                            key={target.key}
                            href={target.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Partager sur ${target.label} (s’ouvre dans un nouvel onglet)`}
                            className={buttonClass}
                        >
                            <TargetIcon size={20} aria-hidden="true" />
                        </a>
                    );
                })}
                <button type="button" onClick={copyLink} aria-label="Copier le lien de l’article" className={buttonClass}>
                    {copied ? <CheckIcon size={20} weight="bold" aria-hidden="true" /> : <LinkSimpleIcon size={20} aria-hidden="true" />}
                </button>
            </div>
            <output className="min-h-5 text-sm font-medium text-emerald-700">
                {copied ? "Lien copié" : ""}
            </output>
        </div>
    );
}