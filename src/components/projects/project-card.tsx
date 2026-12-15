import Link from "next/link";
import { CoverImage } from "@/components/ui/cover-image";
import { fileUrl } from "@/lib/files";
import { getProjectTimeline } from "@/lib/project-dates";
import { excerpt } from "@/lib/text";
import type { Project } from "@/types";
import { ProjectStatus } from "./project-status";

export function ProjectCard({ project }: { readonly project: Project }) {
    const timeline = getProjectTimeline(project.startDate, project.endDate);
    const summary = excerpt(project.resume, 120);

    return (
        <Link href={`/projet/${project.slug}`} className="group flex h-full flex-col">
            <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-slate-100">
                <CoverImage
                    src={fileUrl(project.image)}
                    alt=""
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
                    className="transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                />
                <div className="absolute left-3 top-3">
                    <ProjectStatus statut={project.statut} />
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600">
                {timeline && <span>{timeline.periodLabel}</span>}
                {timeline && project.location && <span aria-hidden="true" className="h-3 w-px bg-slate-300" />}
                {project.location && <span>{project.location}</span>}
            </div>

            <h3 className="mt-2 text-balance text-lg font-semibold leading-snug text-navy-950">
                <span className="link-underline">{project.title}</span>
            </h3>

            {summary && <p className="mt-2 line-clamp-2 text-slate-600">{summary}</p>}
        </Link>
    );
}