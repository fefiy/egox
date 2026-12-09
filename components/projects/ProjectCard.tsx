import { MapPin } from "lucide-react";
import Link from "next/link";
import { formatNumber } from "@/lib/format";
import type { ProjectSummary } from "@/lib/home";
import { CategoryBadge } from "./CategoryBadge";
import { CATEGORY_STYLE } from "./category";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

/** A project in a grid. The whole card is one link; the cover is a decorative category illustration. */
export function ProjectCard({ project, headingLevel = "h3" }: { project: ProjectSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const { icon: Icon, tint, color } = CATEGORY_STYLE[project.category];
  const target = project.trees_target;
  const planted = project.trees_planted_reported ?? 0;
  const percent = target ? Math.min(100, Math.round((planted / target) * 100)) : null;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-shadow hover:border-forest-600 hover:shadow-md"
    >
      <div aria-hidden="true" className={`relative flex h-32 items-center justify-center overflow-hidden ${tint}`}>
        <svg className={`absolute -right-10 -bottom-16 size-56 opacity-25 ${color}`} viewBox="0 0 200 200">
          {[30, 55, 80, 98].map((r) => (
            <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeWidth="2" />
          ))}
        </svg>
        <Icon className={`relative size-12 ${color}`} strokeWidth={1.5} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          <CategoryBadge category={project.category} />
          <ProjectStatusBadge status={project.status} />
        </div>
        <Heading className="text-xl font-bold break-words group-hover:underline">{project.name}</Heading>
        {project.summary && <p className="text-stone-600">{project.summary}</p>}
        <p className="mt-auto flex items-start gap-2 text-sm">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest-600" />
          <span className="break-words">
            {project.location_name} · {project.region}
          </span>
        </p>
        {target !== null && percent !== null && (
          <div>
            <p className="text-sm font-medium">
              {formatNumber(planted)} of {formatNumber(target)} trees planted ({percent}%)
            </p>
            <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-mint-100">
              <div className="h-full rounded-full bg-leaf-500" style={{ width: `${percent}%` }} />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
