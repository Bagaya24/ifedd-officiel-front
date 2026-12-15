import Image from "next/image";
import { AndroidLogoIcon, DownloadIcon } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "../home/reveal";
import type { AppInfo } from "@/config/applications";
import { cn } from "@/lib/cn";
import { fileUrl } from "@/lib/files";

const tint = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, white)`;

export function ApplicationShowcase({ app, index }: { readonly app: AppInfo; readonly index: number }) {
    const apkUrl = fileUrl(app.apkPath);
    const titleId = `app-${app.slug}`;

    return (
        <Reveal>
            <article
                aria-labelledby={titleId}
                className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16"
            >
                <div
                    aria-hidden="true"
                    className={cn(
                        "relative isolate aspect-square overflow-hidden rounded-4xl md:rounded-[2.5rem] lg:col-span-6",
                        index % 2 === 1 && "lg:order-last"
                    )}
                    style={{ backgroundColor: tint(app.accent, 10) }}
                >
                    <div
                        className="absolute -right-20 -top-20 -z-10 size-72 rounded-full opacity-25 blur-2xl"
                        style={{ backgroundColor: app.accent }}
                    />
                    <div className="float-slow absolute inset-[7%] mix-blend-multiply">
                        <Image
                            src={app.image}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 520px, 90vw"
                            className="object-contain"
                        />
                    </div>
                </div>
                <div className="lg:col-span-6">
                    <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-700">
                        <AndroidLogoIcon size={18} weight="fill" aria-hidden="true" style={{ color: app.accent }} />
                        Application Android
                    </p>

                    <h2
                        id={titleId}
                        className="mt-5 text-balance text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-navy-950"
                    >
                        {app.name}
                    </h2>
                    <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">{app.description}</p>

                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                        {apkUrl ? (
                            <a
                                href={apkUrl}
                                download
                                aria-label={`Télécharger ${app.name} (fichier APK pour Android)`}
                                className="inline-flex h-14 items-center gap-3 rounded-full pl-7 pr-2 text-base font-semibold text-white transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                                style={{ backgroundColor: app.accent }}
                            >
                                Télécharger
                                <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/20">
                                    <DownloadIcon size={20} weight="bold" aria-hidden="true" />
                                </span>
                            </a>
                        ) : (
                            <span className="inline-flex h-14 items-center rounded-full bg-slate-100 px-7 text-base font-semibold text-slate-500">
                                Téléchargement indisponible
                            </span>
                        )}
                        <span className="text-sm text-slate-500">Fichier APK</span>
                    </div>
                </div>
            </article>
        </Reveal>
    )
}