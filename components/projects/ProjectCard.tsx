import { MapPin } from "lucide-react";
import Link from "next/link";
import { formatNumber } from "@/lib/format";
import type { ProjectSummary } from "@/lib/home";
import { CategoryBadge } from "./CategoryBadge";
import { ProjectImage } from "./ProjectImage";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

/**
 * A project in a grid. The whole card is one link; the cover is a decorative landscape for its category.
 * Variants for bento grids: "feature" fills a large tile with a tall cover, "compact" drops the summary.
 */
export function ProjectCard({
  project,
  headingLevel = "h3",
  variant = "default",
}: {
  project: ProjectSummary;
  headingLevel?: "h2" | "h3";
  variant?: "default" | "feature" | "compact";
}) {
  const Heading = headingLevel;
  const target = project.trees_target;
  const planted = project.trees_planted_reported ?? 0;
  const percent = target ? Math.min(100, Math.round((planted / target) * 100)) : null;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-leaf-500/60 hover:shadow-[0_12px_32px_-12px_rgba(23,77,54,0.25)]"
    >
      <div
        className={`relative overflow-hidden ${
          variant === "feature" ? "h-48 sm:h-64 lg:h-auto lg:min-h-64 lg:flex-1" : variant === "compact" ? "h-28" : "h-36"
        }`}
      >
        <ProjectImage
          slug={project.slug}
          category={project.category}
          className="size-full transition-transform duration-500 group-hover:scale-105"
          sizes={variant === "feature" ? "(min-width: 1024px) 66vw, 100vw" : undefined}
        />
        {/* Darkens the top edge slightly so the status badge reads on any photo. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/25 to-transparent" />
        {/* Status sits on the cover so the body always starts with one badge row and titles line up. */}
        <div className="absolute top-3 left-3 rounded-full shadow-sm">
          <ProjectStatusBadge status={project.status} />
        </div>
      </div>
      <div className={`flex flex-col gap-3 p-5 ${variant === "feature" ? "sm:p-7" : "flex-1"}`}>
        <div>
          <CategoryBadge category={project.category} />
        </div>
        <Heading
          className={`font-bold break-words group-hover:underline ${variant === "feature" ? "text-2xl sm:text-3xl" : "text-xl"}`}
        >
          {project.name}
        </Heading>
        {project.summary && variant !== "compact" && <p className="text-stone-600">{project.summary}</p>}
        <p className="mt-auto flex items-start gap-2 text-sm">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest-600" />
          <span className="break-words">
            {project.location_name} · {project.region}
          </span>
        </p>
        {target !== null && percent !== null && (
          <div>
            <p className="text-sm font-medium">
              <span className="tabular-nums">{formatNumber(planted)}</span> of <span className="tabular-nums">{formatNumber(target)}</span> trees planted ({percent}%)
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
