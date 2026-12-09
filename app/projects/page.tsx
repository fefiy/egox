import { Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectFilters } from "@/components/projects/ProjectFilters";
import {
  CATEGORY_LABEL,
  PROJECT_CATEGORY_VALUES,
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_VALUES,
} from "@/lib/constants";
import { listProjects } from "@/lib/projects";
import type { ProjectCategory, ProjectStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Green initiatives across Ethiopia: reforestation, water, clean energy and waste. Demo data.",
};

export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">Projects</h1>
          <p className="mt-3 text-lg text-stone-600">
            Green initiatives across Ethiopia. Open one to see its progress, its
            tagged trees and every status change.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-mint-50 px-3 py-1 text-sm text-stone-600">
          <Info aria-hidden="true" className="size-4" /> Demo data
        </p>
      </header>
      <Suspense fallback={<ProjectsSkeleton />}>
        <ProjectResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const pick = <T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | "" =>
  typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : "";

async function ProjectResults({
  searchParams,
}: {
  searchParams: PageProps<"/projects">["searchParams"];
}) {
  const [params, projects] = await Promise.all([searchParams, listProjects()]);
  const regions = [...new Set(projects.map((p) => p.region))].sort();

  // Unknown values (typos, stale links) are ignored rather than showing an empty page.
  const category = pick<ProjectCategory>(
    params.category,
    PROJECT_CATEGORY_VALUES,
  );
  const status = pick<ProjectStatus>(params.status, PROJECT_STATUS_VALUES);
  const region = pick(params.region, regions);

  const visible = projects.filter(
    (p) =>
      (!category || p.category === category) &&
      (!status || p.status === status) &&
      (!region || p.region === region),
  );
  const filtered = Boolean(category || status || region);

  return (
    <section aria-labelledby="results-heading" className="mt-8">
      <h2 id="results-heading" className="sr-only">
        Results
      </h2>
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-mint-50 p-4 sm:p-5">
        <ProjectFilters
          filters={[
            {
              name: "category",
              label: "Category",
              allLabel: "All categories",
              value: category,
              options: PROJECT_CATEGORY_VALUES.map((v) => ({
                value: v,
                label: CATEGORY_LABEL[v],
              })),
            },
            {
              name: "status",
              label: "Status",
              allLabel: "All statuses",
              value: status,
              options: PROJECT_STATUS_VALUES.map((v) => ({
                value: v,
                label: PROJECT_STATUS_LABEL[v],
              })),
            },
            {
              name: "region",
              label: "Region",
              allLabel: "All regions",
              value: region,
              options: regions.map((r) => ({ value: r, label: r })),
            },
          ]}
        />
        <div className="flex items-center gap-3">
          <p role="status" className="font-semibold">
            {visible.length} {visible.length === 1 ? "project" : "projects"}
          </p>
          {filtered && (
            <Link
              href="/projects"
              scroll={false}
              className="inline-flex min-h-11 items-center font-semibold text-forest-600 underline"
            >
              Clear filters
            </Link>
          )}
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <li key={project.slug}>
              <ProjectCard project={project} headingLevel="h3" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-200 p-10 text-center">
          <p className="text-lg font-semibold">
            No projects match these filters.
          </p>
          <p className="mt-1 text-stone-600">
            Try another category, status or region.
          </p>
          <Link
            href="/projects"
            scroll={false}
            className="mt-4 inline-flex min-h-11 items-center font-semibold text-forest-600 underline"
          >
            Clear filters
          </Link>
        </div>
      )}
    </section>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="mt-8" aria-busy="true">
      <p role="status" className="sr-only">
        Loading projects…
      </p>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-24 rounded-2xl bg-mint-50" />
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-96 rounded-2xl bg-mint-50" />
          ))}
        </div>
      </div>
    </div>
  );
}
