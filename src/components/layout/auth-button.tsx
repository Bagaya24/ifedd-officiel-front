"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignInIcon, SignOutIcon } from "@phosphor-icons/react/dist/ssr";
import { useLogout, useSession } from "@/hooks/use-session";
import { cn } from "@/lib/cn";

const variants = {
    /** Ligne pleine largeur dans les menus clairs. */
    menu: "flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-base font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60",
    /** Pastille discrète sur le fond sombre du footer. */
    footer:
        "inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60",
} as const;

/** « Connexion » pour un visiteur, « Se déconnecter » pour l'administrateur connecté. */
export function AuthButton({ variant }: { readonly variant: keyof typeof variants }) {
    const { data: session } = useSession();
    const logout = useLogout();
    const router = useRouter();

    if (session?.isAuthenticated) {
        return (
            <button
                type="button"
                disabled={logout.isPending}
                onClick={() =>
                    logout.mutate(undefined, {
                        onSuccess: () => {
                            router.push("/");
                            router.refresh();
                        },
                    })
                }
                className={cn(variants[variant])}
            >
                <SignOutIcon size={20} aria-hidden="true" />
                Se déconnecter
            </button>
        );
    }

    return (
        <Link href="/login" className={cn(variants[variant])}>
            <SignInIcon size={20} aria-hidden="true" />
            Connexion
        </Link>
    );
}