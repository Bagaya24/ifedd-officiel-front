"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { ArrowLeftIcon, LockSimpleIcon, SignInIcon, UserIcon } from "@phosphor-icons/react/dist/ssr";
import { useLogin } from "@/hooks/use-session";
import { getErrorMessage } from "@/lib/api/errors";
import { safeRedirectPath } from "@/lib/auth/redirect";

const fieldClass =
    "w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 motion-reduce:transition-none";

export function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const login = useLogin();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);

    // `next` est validé côté client : seuls les chemins internes sont autorisés.
    const next = safeRedirectPath(searchParams.get("next"));

    async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        login.mutate(
            { username, password },
            {
                onSuccess: () => {
                    router.push(next);
                    router.refresh();
                },
                onError: (err) => setError(getErrorMessage(err)),
            },
        );
    }

    return (
        <section className="flex min-h-[calc(100dvh-var(--header-h))] items-center justify-center px-5 py-16 sm:px-8">
            <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-8 shadow-2xl shadow-navy-950/5 sm:p-10">
                <span className="inline-flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <LockSimpleIcon size={24} weight="duotone" aria-hidden="true" />
                </span>

                <h1 className="mt-6 text-3xl font-semibold tracking-tight text-navy-950">Connexion</h1>
                <p className="mt-2 text-slate-600">Accédez à l’espace d’administration.</p>

                <form onSubmit={onSubmit} noValidate className="mt-8 flex flex-col gap-5">
                    <div>
                        <label htmlFor="username" className="text-sm font-medium text-navy-950">
                            Nom d’utilisateur
                        </label>
                        <div className="relative mt-2">
                            <UserIcon
                                size={20}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                id="username"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                autoComplete="username"
                                className={`${fieldClass} h-12 pl-12`}
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="password" className="text-sm font-medium text-navy-950">
                            Mot de passe
                        </label>
                        <div className="relative mt-2">
                            <LockSimpleIcon
                                size={20}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                autoComplete="current-password"
                                className={`${fieldClass} h-12 pl-12`}
                            />
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm font-medium text-rose-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={login.isPending}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy-950 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 motion-reduce:transition-none"
                    >
                        <SignInIcon size={20} weight="bold" aria-hidden="true" />
                        {login.isPending ? "Connexion…" : "Se connecter"}
                    </button>
                </form>

                <Link
                    href="/"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-navy-950 motion-reduce:transition-none"
                >
                    <ArrowLeftIcon size={16} aria-hidden="true" />
                    Retour à l’accueil
                </Link>
            </div>
        </section>
    );
}