import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { Carousel } from "@/components/ui/carousel";
import { CoverImage } from "@/components/ui/cover-image";
import { ProjectStatus } from "@/components/projects/project-status";
import { Reveal } from "./reveal";
import { fileUrl } from "@/lib/files";
import { WIDE_CONTAINER } from "@/lib/layout";
import { getProjectTimeline } from "@/lib/project-dates";
import type { Project } from "@/types";

function ProjectSlide({ project }: { readonly project: Project }) {
    const timeline = getProjectTimeline(project.startDate, project.endDate);

    return (
        <Reveal>
            <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
                <div className="relative aspect-4/3 overflow-hidden rounded-3.5xl bg-navy-900 sm:aspect-16/10 md:rounded-4xl lg:col-span-7 lg:aspect-4/3 lg:max-h-[75svh]">
                    <CoverImage
                        src={fileUrl(project.image)}
                        alt={project.title}
                        sizes="(min-width: 1024px) 640px, 100vw"
                    />
                </div>

                <div className="lg:col-span-5">
                    <ProjectStatus statut={project.statut} tone="dark" />

                    <h3 className="mt-5 text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-semibold leading-[1.1] tracking-tight">
                        {project.title}
                    </h3>
                    {project.resume && (
                        <p className="mt-4 line-clamp-5 leading-relaxed text-white/75">{project.resume}</p>
                    )}

                    <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
                        {timeline && (
                            <>
                                <div>
                                    <dt className="text-sm text-white/60">Durée</dt>
                                    <dd className="mt-1 text-xl font-semibold">{timeline.durationLabel}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm text-white/60">Période</dt>
                                    <dd className="mt-1 text-lg font-semibold leading-snug">{timeline.periodLabel}</dd>
                                </div>
                            </>
                        )}
                        {project.location && (
                            <div className={timeline ? "col-span-2" : undefined}>
                                <dt className="text-sm text-white/60">Lieu</dt>
                                <dd className="mt-1 font-medium">{project.location}</dd>
                            </div>
                        )}
                    </dl>

                    {project.statut === "en_cours" && timeline && (
                        <div className="mt-6">
                            <div className="flex items-baseline justify-between text-sm">
                                <span className="text-white/60">Avancement</span>
                                <span className="font-semibold">{timeline.progress} %</span>
                            </div>
                            <div
                                role="progressbar"
                                aria-label="Avancement du projet"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={timeline.progress}
                                className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15"
                            >
                                <div
                                    className="progress-fill h-full rounded-full bg-sun"
                                    style={{ "--pct": `${timeline.progress}%` } as CSSProperties}
                                />
                            </div>
                            {timeline.remainingLabel && (
                                <p className="mt-2 text-sm text-white/60">{timeline.remainingLabel}</p>
                            )}
                        </div>
                    )}

                    <Link
                        href={`/projet/${project.slug}`}
                        className="mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-sun pl-6 pr-2 text-base font-semibold text-navy-950 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                        Découvrir le projet
                        <span className="inline-flex size-9 items-center justify-center rounded-full bg-navy-950 text-sun">
                            <ArrowUpRightIcon size={18} weight="bold" aria-hidden="true" />
                        </span>
                    </Link>
                </div>
            </article>
        </Reveal>
    );
}

export function ProjectsSection({ projects }: { readonly projects: readonly Project[] }) {
    if (projects.length === 0) return null;

    return (
        <section id="projets" aria-labelledby="projects-title" className="scroll-mt-28 px-3 py-6 sm:px-4 sm:py-8">
            <div className={`${WIDE_CONTAINER} relative overflow-hidden rounded-4xl bg-navy-950 text-white md:rounded-[2.5rem] [&_*:focus-visible]:outline-sun`}>
                <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-brand-500/25 blur-3xl" />
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full bg-sun/10 blur-3xl" />

                <div className="relative px-6 py-16 sm:px-10 md:px-14 md:py-24 xl:px-20">
                    <Reveal className="max-w-2xl">
                        <h2 id="projects-title" className="text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-tight">
                            Nos projets en cours
                        </h2>
                        <p className="mt-4 text-lg text-white/70">Les actions que l’IFEDD mène actuellement sur le terrain.</p>
                    </Reveal>

                    <div className="mt-12 md:mt-16">
                        {projects.length === 1 ? (
                            <ul><li><ProjectSlide project={projects[0] as Project} /></li></ul>
                        ) : (
                            <Carousel label="Projets en cours" indicator="dots" tone="dark" listClassName="gap-8">
                                {projects.map((project) => (
                                    <li key={project.id} className="w-full shrink-0 snap-start">
                                        <ProjectSlide project={project} />
                                    </li>
                                ))}
                            </Carousel>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}