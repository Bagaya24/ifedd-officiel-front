import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
    ArrowLeftIcon,
    BuildingsIcon,
    CalendarBlankIcon,
    ClockIcon,
    EnvelopeSimpleIcon,
    MapPinIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/home/reveal";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectProgress } from "@/components/projects/project-progress";
import { ProjectStatus } from "@/components/projects/project-status";
import { CoverImage } from "@/components/ui/cover-image";
import { contact } from "@/config/site";
import { getProjectBySlug, getRelatedProjects } from "@/data/projects";
import { fileUrl } from "@/lib/files";
import { getProjectTimeline } from "@/lib/project-dates";
import { sanitizeRichText } from "@/lib/sanitize";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;

interface ProjectPageProps {
    readonly params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);
    if (!project) return { title: "Projet introuvable", robots: { index: false } };

    return buildMetadata({
        title: project.title,
        description: project.resume || undefined,
        path: `/projet/${project.slug}`,
        image: fileUrl(project.image),
    });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);
    if (!project) notFound();

    const timeline = getProjectTimeline(project.startDate, project.endDate);
    const cover = fileUrl(project.image);
    const body = sanitizeRichText(project.description);
    const related = await getRelatedProjects(project, 3);
    const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(`Projet : ${project.title}`)}`;

    return (
        <article>
            <header className="px-5 pb-10 pt-12 sm:px-8 md:pb-14 md:pt-20 lg:px-12">
                <div className="mx-auto max-w-6xl">
                    <Link href="/projets" className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-slate-600 transition-colors hover:text-navy-950 motion-reduce:transition-none">
                        <ArrowLeftIcon size={16} aria-hidden="true" />
                        Tous les projets
                    </Link>

                    <h1 className="mt-8 max-w-4xl text-balance text-[clamp(2rem,5.2vw,4.25rem)] font-semibold leading-[1.05] tracking-tight text-navy-950">
                        {project.title}
                    </h1>

                    {project.resume && (
                        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-600 md:text-xl">{project.resume}</p>
                    )}

                    <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
                        <li><ProjectStatus statut={project.statut} /></li>
                        {timeline && (
                            <>
                                <li className="inline-flex items-center gap-2">
                                    <CalendarBlankIcon size={18} aria-hidden="true" className="text-slate-400" />
                                    {timeline.periodLabel}
                                </li>
                                <li className="inline-flex items-center gap-2">
                                    <ClockIcon size={18} aria-hidden="true" className="text-slate-400" />
                                    {timeline.durationLabel}
                                </li>
                            </>
                        )}
                        {project.location && (
                            <li className="inline-flex items-center gap-2">
                                <MapPinIcon size={18} aria-hidden="true" className="text-slate-400" />
                                {project.location}
                            </li>
                        )}
                    </ul>

                    {project.statut === "en_cours" && timeline && (
                        <ProjectProgress progress={timeline.progress} detail={timeline.remainingLabel} className="mt-8 max-w-xl" />
                    )}
                </div>
            </header>

            {cover && (
                <div className="px-5 sm:px-8 lg:px-12">
                    <Reveal variant="image" className="mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] md:rounded-[2.5rem]">
                        <div className="relative aspect-4/3 bg-slate-100 sm:aspect-video lg:aspect-2/1">
                            <CoverImage src={cover} alt={`Illustration du projet : ${project.title}`} sizes="(min-width: 1152px) 1152px, 100vw" />
                        </div>
                    </Reveal>
                </div>
            )}

            <div className="px-5 pb-24 pt-12 sm:px-8 md:pt-16 lg:px-12">
                <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:gap-16">
                    <div className="lg:col-span-8">
                        {body ? (
                            <div className="prose-ifedd max-w-176" dangerouslySetInnerHTML={{ __html: body }} />
                        ) : (
                            <p className="max-w-176 text-lg leading-relaxed text-slate-700">{project.resume}</p>
                        )}
                    </div>

                    <aside aria-label="Actions et partenaires" className="lg:col-span-4">
                        <div className="lg:sticky lg:top-28">
                            <div className="rounded-4xl bg-brand-50 p-6 sm:p-8">
                                <h2 className="text-lg font-semibold text-navy-950">Ce projet vous concerne ?</h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    Écrivez-nous pour poser une question, rejoindre le projet ou en soutenir une étape.
                                </p>
                                <a href={mailto} className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-navy-950 px-6 text-base font-semibold text-white transition-colors hover:bg-brand-700 motion-reduce:transition-none">
                                    <EnvelopeSimpleIcon size={20} weight="bold" aria-hidden="true" />
                                    Nous écrire
                                </a>

                                {project.partenaires.length > 0 && (
                                    <div className="mt-8 border-t border-navy-900/10 pt-6">
                                        <h3 className="flex items-center gap-2 text-sm font-semibold text-navy-950">
                                            <BuildingsIcon size={18} aria-hidden="true" className="text-brand-700" />
                                            Partenaires
                                        </h3>
                                        <ul className="mt-3 flex flex-wrap gap-2">
                                            {project.partenaires.map((partenaire) => (
                                                <li key={partenaire.id} className="rounded-full border border-navy-900/10 bg-white px-3 py-1 text-sm text-slate-700">
                                                    {partenaire.name}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            {related.length > 0 && (
                <section aria-labelledby="autres-projets" className="border-t border-slate-200 bg-brand-50/50 px-5 py-20 sm:px-8 lg:px-12">
                    <div className="mx-auto max-w-6xl">
                        <h2 id="autres-projets" className="text-3xl font-semibold tracking-tight text-navy-950 md:text-4xl">Autres projets</h2>
                        <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <li key={item.id}><ProjectCard project={item} /></li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </article>
    );
}