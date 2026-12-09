import { ArrowLeft, ChevronRight, CircleCheck, ExternalLink, Plus, Sprout } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { updateProject } from "@/app/dashboard/project-actions";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProjectForm } from "@/components/dashboard/ProjectForm";
import { StatusChangeDialog } from "@/components/dashboard/StatusChangeDialog";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PROJECT_STATUS_LABEL, PROJECT_STATUS_VALUES, TREE_STATUS_LABEL } from "@/lib/constants";
import { getEditableProject, listProjectTrees } from "@/lib/dashboard";
import { formatDate } from "@/lib/format";
import { splitLocation } from "@/lib/project-form";

export const metadata: Metadata = {
  title: "Edit project",
  robots: { index: false },
};

const STATUS_OPTIONS = PROJECT_STATUS_VALUES.map((value) => ({ value, label: PROJECT_STATUS_LABEL[value] }));

export default function EditProjectPage({ params, searchParams }: PageProps<"/dashboard/projects/[slug]">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<p role="status" className="text-stone-600">Loading project…</p>}>
        <EditProject params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditProject({
  params,
  searchParams,
}: Pick<PageProps<"/dashboard/projects/[slug]">, "params" | "searchParams">) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const project = await getEditableProject(slug);
  if (!project) notFound();
  const trees = await listProjectTrees(project.id);

  const location = splitLocation(project.location_name, project.lat, project.lng);
  const initial = {
    name: project.name,
    summary: project.summary ?? "",
    description: project.description ?? "",
    category: project.category,
    status: project.status,
    location_id: location.location_id,
    site: location.site,
    lat: project.lat.toFixed(5),
    lng: project.lng.toFixed(5),
    trees_target: project.trees_target?.toString() ?? "",
    trees_planted_reported: project.trees_planted_reported?.toString() ?? "",
    start_date: project.start_date ?? "",
    organizer: project.organizer ?? "",
  };

  return (
    <>
      <DashboardHeader title={project.name}>
        <Link href="/dashboard/projects" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-600 hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" /> All projects
        </Link>
        <p className="text-sm font-semibold text-stone-600">Edit project</p>
      </DashboardHeader>

      {query.saved === "created" && (
        <p role="status" className="mt-6 flex items-center gap-2 rounded-xl bg-mint-100 p-3 font-medium text-forest-800">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" /> Project created. It&apos;s now listed on the
          dashboard.
        </p>
      )}

      <section aria-labelledby="status-heading" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-mint-50 p-5">
        <div>
          <h2 id="status-heading" className="text-sm text-stone-600">Status</h2>
          <div className="mt-1 flex items-center gap-1">
            <ProjectStatusBadge status={project.status} />
            <StatusChangeDialog
              entity="project"
              id={project.id}
              slug={project.slug}
              name={project.name}
              current={project.status}
              options={STATUS_OPTIONS}
            />
          </div>
        </div>
        <Link href={`/projects/${project.slug}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-forest-600 hover:underline">
          View public page <ExternalLink aria-hidden="true" className="size-4" />
        </Link>
      </section>

      <section aria-labelledby="trees-heading" className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="trees-heading" className="text-lg font-bold">
              Tagged trees <span className="font-normal text-stone-600 tabular-nums">({trees.length})</span>
            </h2>
            <p className="text-sm text-stone-600">Each gets its own code, public page and printable QR tag.</p>
          </div>
          <ButtonLink href={`/dashboard/projects/${project.slug}/trees/new`}>
            <Plus aria-hidden="true" className="size-4" /> Add a tree
          </ButtonLink>
        </div>
        {trees.length > 0 ? (
          <ul className="mt-4 divide-y divide-stone-200 border-t border-stone-200">
            {trees.map((t) => (
              <li key={t.code}>
                <Link
                  href={`/dashboard/trees/${t.code}`}
                  className="group flex min-h-11 items-center gap-3 py-2.5 hover:bg-mint-50"
                >
                  <Sprout aria-hidden="true" className="size-4 shrink-0 text-leaf-500" />
                  <span className="font-semibold tabular-nums">{t.code}</span>
                  <span className="min-w-0 flex-1 truncate">{t.species_common}</span>
                  <span className="hidden text-sm text-stone-600 sm:inline">
                    {TREE_STATUS_LABEL[t.status]} · planted {formatDate(t.planted_on)}
                  </span>
                  <ChevronRight aria-hidden="true" className="size-4 text-stone-600 group-hover:text-forest-800" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl bg-mint-50 p-4 text-sm text-stone-600">
            No trees tagged yet. Add the first one to give it a QR code people can scan.
          </p>
        )}
      </section>

      <div className="mt-8">
        <ProjectForm
          mode="edit"
          action={updateProject}
          initial={initial}
          id={project.id}
          slug={project.slug}
          updatedAt={project.updated_at}
        />
      </div>
    </>
  );
}
