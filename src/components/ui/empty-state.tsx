import Link from "next/link";
import type { ReactNode } from "react";

interface EmptyStateProps {
    readonly icon: ReactNode;
    readonly title: string;
    readonly description?: string;
    readonly action?: { label: string; href: string };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                {icon}
            </span>
            <h2 className="mt-6 text-2xl font-semibold text-navy-950">{title}</h2>
            {description && <p className="mt-3 text-slate-600">{description}</p>}
            {action && (
                <Link
                    href={action.href}
                    className="mt-8 inline-flex h-12 items-center rounded-full bg-navy-950 px-6 text-base font-semibold text-white transition-colors hover:bg-brand-700 motion-reduce:transition-none"
                >
                    {action.label}
                </Link>
            )}
        </div>
    );
}