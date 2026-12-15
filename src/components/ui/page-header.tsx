import { AsteriskIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";

interface PageHeaderProps {
    readonly title: string;
    readonly description?: string;
    readonly children?: ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
    return (
        <header className="relative overflow-hidden bg-linear-to-b from-brand-50/80 to-white px-5 pb-12 pt-16 sm:px-8 md:pb-16 md:pt-24 lg:px-12">
            <AsteriskIcon
                aria-hidden="true"
                weight="bold"
                size={220}
                className="pointer-events-none absolute -right-8 -top-6 hidden text-sun/20 md:block"
            />
            <div className="relative mx-auto max-w-6xl">
                <h1 className="text-[clamp(2.5rem,6.5vw,5.5rem)] font-semibold leading-none tracking-[0.03em] text-navy-950">
                    {title}
                </h1>
            </div>
            {description && (
                <p className="mt-5 max-w-2xl text-lg text-slate-600 md:text-xl">
                    {description}
                </p>
            )}
            {children && <div className="mt-8 md:mt-10">{children}</div>}
        </header>
    )
}