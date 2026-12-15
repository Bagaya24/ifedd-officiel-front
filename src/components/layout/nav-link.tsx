"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/site";
import { cn } from "@/lib/cn";

export function isActivePath(pathname: string, item: NavItem): boolean {
    const prefixes = item.activeFor ?? [item.href];
    return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

const variants = {
    desktop:
        "rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700",
    mobile:
        "flex min-h-12 items-center rounded-2xl px-4 text-lg font-medium text-slate-800 transition-colors hover:bg-slate-100 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700",
} as const;

interface NavLinkProps {
    readonly item: NavItem;
    readonly variant: keyof typeof variants;
}

export function NavLink({ item, variant }: NavLinkProps) {
    const pathname = usePathname();
    const active = isActivePath(pathname, item);

    return (
        <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn("inline-flex items-center", variants[variant])}
        >
            {item.label}
        </Link>
    );
}