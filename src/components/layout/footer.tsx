import Link from "next/link";
import {
    ArrowUpIcon,
    EnvelopeSimpleIcon,
    MapPinIcon,
    PhoneIcon,
    WhatsappLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { contact, footerNav, openingHours, socialLinks } from "@/config/site";
import { SITE_FULL_NAME } from "@/lib/constants";
import { AuthButton } from "./auth-button";
import { socialIcons } from "./icons";
import { Logo } from "./logo";
import { SubscribeForm } from "../newsletter/subscribe-form";

function IconBadge({ children }: { readonly children: ReactNode }) {
    return (
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sun">
            {children}
        </span>
    );
}

const linkClass =
    "rounded text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline";

export function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer id="contact" className="scroll-mt-24 px-3 pb-3 pt-16 sm:px-4 sm:pb-4 md:pt-24">
            <div className="relative mx-auto max-w-8xl overflow-hidden rounded-4xl bg-navy-950 text-white md:rounded-[2.5rem] [&_*:focus-visible]:outline-sun">
                {/* Halos de lumière : profondeur discrète, sans image. */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-brand-500/25 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-24 bottom-1/3 size-72 rounded-full bg-sun/10 blur-3xl"
                />

                <div className="relative px-6 pt-12 sm:px-10 md:px-14 md:pt-16">
                    {/* Accroche + actions */}
                    <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-12">
                        <h2 className="max-w-2xl text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl md:text-5xl">
                            Des femmes entrepreneures au service du développement durable.
                        </h2>
                        <div className="flex flex-wrap gap-3">
                            <a
                                href={`mailto:${contact.email}`}
                                className="inline-flex h-12 items-center gap-2 rounded-full bg-sun px-6 text-base font-semibold text-navy-950 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                            >
                                <EnvelopeSimpleIcon size={20} weight="bold" aria-hidden="true" />
                                Nous écrire
                            </a>
                            <a
                                href={contact.phone.whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 text-base font-semibold transition-colors hover:bg-white/10"
                            >
                                <WhatsappLogoIcon size={20} weight="bold" aria-hidden="true" />
                                WhatsApp
                                <span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
                            </a>
                        </div>
                    </div>

                    <hr className="mt-12 border-white/10 md:mt-16" />

                    {/* Colonnes */}
                    <div className="grid gap-12 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
                        <div className="sm:col-span-2 lg:col-span-4">
                            <Logo tone="light" alt="IFEDD" className="w-30" sizes="160px" />
                            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/70">{SITE_FULL_NAME}.</p>
                            <ul className="mt-6 flex gap-2">
                                {socialLinks.map(({ key, label, href }) => {
                                    const Icon = socialIcons[key];
                                    return (
                                        <li key={key}>
                                            <a
                                                href={href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={`IFEDD sur ${label} (s’ouvre dans un nouvel onglet)`}
                                                className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-colors hover:border-sun hover:bg-sun hover:text-navy-950"
                                            >
                                                <Icon size={20} aria-hidden="true" />
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <nav aria-label="Pied de page" className="lg:col-span-2">
                            <h3 className="text-sm font-semibold">Navigation</h3>
                            <ul className="mt-4 flex flex-col gap-3 text-sm">
                                {footerNav.map((item) => (
                                    <li key={item.href}>
                                        <Link href={item.href} className={linkClass}>
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <div className="lg:col-span-3">
                            <h3 className="text-sm font-semibold">Nous trouver</h3>
                            <address className="mt-4 flex flex-col gap-5 text-sm not-italic">
                                {contact.addresses.map((address) => (
                                    <div key={address.city} className="flex gap-3">
                                        <IconBadge>
                                            <MapPinIcon size={18} aria-hidden="true" />
                                        </IconBadge>
                                        <div>
                                            <p className="font-medium">{address.city}</p>
                                            <p className="mt-0.5 leading-relaxed text-white/70">{address.text}</p>
                                            {address.mapUrl && (
                                                <a
                                                    href={address.mapUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`${linkClass} mt-1 inline-block`}
                                                >
                                                    Voir sur la carte
                                                  
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <div className="flex items-center gap-3">
                                    <IconBadge>
                                        <PhoneIcon size={18} aria-hidden="true" />
                                    </IconBadge>
                                    <a href={`tel:${contact.phone.tel}`} className={linkClass}>
                                        {contact.phone.label}
                                    </a>
                                </div>
                                <div className="flex items-center gap-3">
                                    <IconBadge>
                                        <EnvelopeSimpleIcon size={18} aria-hidden="true" />
                                    </IconBadge>
                                    <a href={`mailto:${contact.email}`} className={`${linkClass} break-all`}>
                                        {contact.email}
                                    </a>
                                </div>
                            </address>
                        </div>

                        <div className="lg:col-span-3">
                            <h3 className="text-sm font-semibold">Horaires</h3>
                            <dl className="mt-4 text-sm">
                                {openingHours.map((row) => (
                                    <div
                                        key={row.days}
                                        className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3 first:pt-0"
                                    >
                                        <dt className="text-white/70">{row.days}</dt>
                                        <dd className="font-medium">{row.hours}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>

                                        {/* Newsletter */}
                    <div className="border-t border-white/10 py-10">
                        <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
                            <div>
                                <h3 className="text-xl font-semibold">Restez informé</h3>
                                <p className="mt-2 text-sm leading-relaxed text-white/70">
                                    Recevez nos actualités, projets et offres d’emploi directement par e-mail.
                                </p>
                            </div>
                            <SubscribeForm tone="dark" />
                        </div>
                    </div>


                    {/* Barre du bas */}
                    <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-white/10 py-6 text-sm text-white/60 sm:flex-row sm:items-center">
                        <p>© {year} IFEDD. Tous droits réservés.</p>
                        <div className="flex items-center gap-2">
                            <AuthButton variant="footer" />
                            <a
                                href="#top"
                                aria-label="Retour en haut de la page"
                                className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                            >
                                <ArrowUpIcon size={18} aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Mot-symbole : seul élément décoratif, à moitié englouti par le panneau. */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none relative h-[0.6em] select-none overflow-hidden text-center text-[clamp(5.5rem,27vw,21rem)] font-bold leading-none tracking-tighter"
                >
                    <span className="bg-linear-to-b from-white/25 to-transparent bg-clip-text text-transparent">
                        IFEDD
                    </span>
                </div>
            </div>
        </footer>
    );
}