import { ChevronRight, Plus, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { StatusChangeDialog } from "@/components/dashboard/StatusChangeDialog";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { HealthBadge } from "@/components/trees/HealthBadge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import {
  CATEGORY_LABEL,
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_VALUES,
  TREE_STATUS_LABEL,
} from "@/lib/constants";
import { listDashboardProjects, listDashboardTrees, type DashboardProject, type DashboardTree } from "@/lib/dashboard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

const PROJECT_STATUS_OPTIONS = PROJECT_STATUS_VALUES.map((value) => ({ value, label: PROJECT_STATUS_LABEL[value] }));

type View = "projects" | "trees";

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <DashboardHeader title="Dashboard" />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function DashboardContent({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const params = await searchParams;
  const view: View = params.view === "trees" ? "trees" : "projects";
  const [projects, trees] = await Promise.all([listDashboardProjects(), listDashboardTrees()]);

  const needAttention = trees.filter((t) => t.latest?.health === "stressed" || t.latest?.health === "critical");
  const active = projects.filter((p) => p.status === "active").length;

  return (
    <>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat value={projects.length} label="projects" />
        <Stat value={trees.length} label="tagged trees" />
        <Stat value={active} label="active projects" />
        <Stat
          value={needAttention.length}
          label={needAttention.length === 1 ? "tree needs attention" : "trees need attention"}
          tone={needAttention.length > 0 ? "warn" : "default"}
        />
      </ul>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-3 border-b border-stone-200">
      <nav aria-label="Records">
        <ul className="flex gap-1">
          <Tab href="/dashboard" active={view === "projects"}>
            Projects <span className="text-stone-600">{projects.length}</span>
          </Tab>
          <Tab href="/dashboard?view=trees" active={view === "trees"}>
            Trees <span className="text-stone-600">{trees.length}</span>
          </Tab>
        </ul>
      </nav>
      {view === "projects" && (
        <ButtonLink href="/dashboard/projects/new" className="mb-2">
          <Plus aria-hidden="true" className="size-4" /> New project
        </ButtonLink>
      )}
      </div>

      <div className="mt-6">{view === "projects" ? <ProjectRecords projects={projects} /> : <TreeRecords trees={trees} />}</div>
    </>
  );
}

function Stat({ value, label, tone = "default" }: { value: number; label: string; tone?: "default" | "warn" }) {
  return (
    <li className={`rounded-2xl p-4 sm:p-5 ${tone === "warn" ? "bg-soil-100" : "bg-mint-50"}`}>
      <p className="flex items-center gap-2 text-3xl font-extrabold">
        {tone === "warn" && <TriangleAlert aria-hidden="true" className="size-6 text-soil-800" />}
        {value}
      </p>
      <p className="mt-1 text-sm font-medium text-stone-600">{label}</p>
    </li>
  );
}

function Tab({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={active ? "page" : undefined}
        className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-4 font-semibold ${
          active ? "border-forest-600 text-forest-600" : "border-transparent text-ink-900 hover:border-stone-200"
        }`}
      >
        {children}
      </Link>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Projects: table on wide screens, cards on phones
// ---------------------------------------------------------------------------

function ProjectRecords({ projects }: { projects: DashboardProject[] }) {
  return (
    <>
      <table className="hidden w-full text-left md:table">
        <caption className="sr-only">Projects</caption>
        <thead className="text-sm text-stone-600">
          <tr className="border-b border-stone-200">
            <th scope="col" className="py-3 pr-4 font-semibold">Name</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Category</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Region</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Status</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Updated</th>
            <th scope="col" className="py-3 font-semibold"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id} className="border-b border-stone-200 align-middle">
              <th scope="row" className="max-w-xs py-3 pr-4 font-semibold break-words">
                <Link href={`/dashboard/projects/${p.slug}`} className="hover:underline">
                  {p.name}
                </Link>
              </th>
              <td className="py-3 pr-4">{CATEGORY_LABEL[p.category]}</td>
              <td className="py-3 pr-4">{p.region}</td>
              <td className="py-3 pr-4">
                <div className="flex items-center gap-1">
                  <ProjectStatusBadge status={p.status} />
                  <ProjectStatusDialog project={p} />
                </div>
              </td>
              <td className="py-3 pr-4 whitespace-nowrap">{formatDate(p.updated_at.slice(0, 10))}</td>
              <td className="py-3 text-right">
                <EditLink project={p} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="space-y-3 md:hidden">
        {projects.map((p) => (
          <li key={p.id} className="rounded-2xl border border-stone-200 p-4">
            <p className="font-semibold break-words">{p.name}</p>
            <p className="mt-1 text-sm text-stone-600">
              {CATEGORY_LABEL[p.category]} · {p.region} · updated {formatDate(p.updated_at.slice(0, 10))}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1">
                <ProjectStatusBadge status={p.status} />
                <ProjectStatusDialog project={p} />
              </span>
              <EditLink project={p} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function EditLink({ project }: { project: DashboardProject }) {
  return (
    <Link
      href={`/dashboard/projects/${project.slug}`}
      aria-label={`Edit ${project.name}`}
      className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
    >
      Edit <ChevronRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

function ProjectStatusDialog({ project }: { project: DashboardProject }) {
  return (
    <StatusChangeDialog
      entity="project"
      id={project.id}
      slug={project.slug}
      name={project.name}
      current={project.status}
      options={PROJECT_STATUS_OPTIONS}
    />
  );
}

// ---------------------------------------------------------------------------
// Trees: each row links to the tree's management page
// ---------------------------------------------------------------------------

function TreeRecords({ trees }: { trees: DashboardTree[] }) {
  return (
    <>
      <table className="hidden w-full text-left md:table">
        <caption className="sr-only">Tagged trees</caption>
        <thead className="text-sm text-stone-600">
          <tr className="border-b border-stone-200">
            <th scope="col" className="py-3 pr-4 font-semibold">Tree</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Project</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Latest health</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Status</th>
            <th scope="col" className="py-3 font-semibold"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {trees.map((t) => (
            <tr key={t.id} className="border-b border-stone-200 align-middle">
              <th scope="row" className="py-3 pr-4 font-semibold">
                {t.species_common}
                <span className="block text-sm font-normal text-stone-600">{t.code}</span>
              </th>
              <td className="max-w-56 py-3 pr-4 break-words">{t.project_name}</td>
              <td className="py-3 pr-4">
                {t.latest ? (
                  <span className="flex flex-wrap items-center gap-2">
                    <HealthBadge health={t.latest.health} />
                    <span className="text-sm text-stone-600">{formatDate(t.latest.checked_on)}</span>
                  </span>
                ) : (
                  <span className="text-stone-600">No checks yet</span>
                )}
              </td>
              <td className="py-3 pr-4">{TREE_STATUS_LABEL[t.status]}</td>
              <td className="py-3 text-right">
                <ManageLink tree={t} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="space-y-3 md:hidden">
        {trees.map((t) => (
          <li key={t.id} className="rounded-2xl border border-stone-200 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{t.species_common}</p>
                <p className="text-sm text-stone-600">
                  {t.code} · {TREE_STATUS_LABEL[t.status]}
                </p>
              </div>
              {t.latest && <HealthBadge health={t.latest.health} />}
            </div>
            <p className="mt-1 text-sm break-words text-stone-600">{t.project_name}</p>
            <div className="mt-2">
              <ManageLink tree={t} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ManageLink({ tree }: { tree: DashboardTree }) {
  return (
    <Link
      href={`/dashboard/trees/${tree.code}`}
      aria-label={`Manage ${tree.species_common}, ${tree.code}`}
      className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
    >
      Manage <ChevronRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" className="mt-8">
      <p role="status" className="sr-only">Loading dashboard…</p>
      <div aria-hidden="true" className="animate-pulse">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-mint-50" />
          ))}
        </div>
        <div className="mt-10 h-11 w-60 rounded-lg bg-stone-200" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 rounded-xl bg-mint-50" />
          ))}
        </div>
      </div>
    </div>
  );
}
