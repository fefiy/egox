import { ArrowRight, ChevronRight, Plus, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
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
import { listDashboardProjects, listDashboardTrees } from "@/lib/dashboard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

const PROJECT_STATUS_OPTIONS = PROJECT_STATUS_VALUES.map((value) => ({ value, label: PROJECT_STATUS_LABEL[value] }));

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <DashboardHeader title="Dashboard">
        <p className="text-sm font-semibold text-stone-600">Overview</p>
      </DashboardHeader>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function DashboardContent({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const params = await searchParams;
  if (params.view === "trees") redirect("/dashboard/trees");

  const [projects, trees] = await Promise.all([listDashboardProjects(), listDashboardTrees()]);

  const needAttention = trees.filter((t) => t.latest?.health === "stressed" || t.latest?.health === "critical");
  const active = projects.filter((p) => p.status === "active").length;

  return (
    <>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat href="/dashboard/projects" value={projects.length} label="projects" />
        <Stat href="/dashboard/trees" value={trees.length} label="tagged trees" />
        <Stat href="/dashboard/projects?status=active" value={active} label="active projects" />
        <Stat
          href="/dashboard/trees?health=attention"
          value={needAttention.length}
          label={needAttention.length === 1 ? "tree needs attention" : "trees need attention"}
          tone={needAttention.length > 0 ? "warn" : "default"}
        />
      </ul>

      <DashboardCharts projects={projects} trees={trees} />

      <section aria-labelledby="attention-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="attention-heading" className="text-xl font-bold">
            Trees needing attention
          </h2>
          <Link
            href="/dashboard/trees"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-forest-600 hover:underline"
          >
            All trees <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {needAttention.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-stone-200 p-4 text-stone-600">
            All tagged trees are healthy or replaced.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-200 rounded-2xl border border-stone-200">
            {needAttention.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{t.species_common}</span>
                    <span className="text-sm text-stone-600">{t.code}</span>
                    {t.latest && <HealthBadge health={t.latest.health} />}
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    {t.project_name} · {TREE_STATUS_LABEL[t.status]}
                    {t.latest ? ` · checked ${formatDate(t.latest.checked_on)}` : ""}
                  </p>
                </div>
                <Link
                  href={`/dashboard/trees/${t.code}`}
                  aria-label={`Manage ${t.species_common}, ${t.code}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
                >
                  Manage <ChevronRight aria-hidden="true" className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recent-projects-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="recent-projects-heading" className="text-xl font-bold">
            Recent projects
          </h2>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/projects"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-forest-600 hover:underline"
            >
              Manage all <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <ButtonLink href="/dashboard/projects/new">
              <Plus aria-hidden="true" className="size-4" /> New project
            </ButtonLink>
          </div>
        </div>

        <ul className="mt-3 divide-y divide-stone-200 rounded-2xl border border-stone-200">
          {projects.slice(0, 5).map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <Link href={`/dashboard/projects/${p.slug}`} className="font-semibold hover:underline">
                  {p.name}
                </Link>
                <p className="mt-1 text-sm text-stone-600">
                  {CATEGORY_LABEL[p.category]} · {p.region} · updated {formatDate(p.updated_at.slice(0, 10))}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <ProjectStatusBadge status={p.status} />
                <StatusChangeDialog
                  entity="project"
                  id={p.id}
                  slug={p.slug}
                  name={p.name}
                  current={p.status}
                  options={PROJECT_STATUS_OPTIONS}
                />
                <Link
                  href={`/dashboard/projects/${p.slug}`}
                  aria-label={`Edit ${p.name}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
                >
                  Edit <ChevronRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Stat({
  href,
  value,
  label,
  tone = "default",
}: {
  href: string;
  value: number;
  label: string;
  tone?: "default" | "warn";
}) {
  return (
    <li>
      <Link
        href={href}
        className={`block rounded-2xl p-4 transition-colors sm:p-5 ${
          tone === "warn" ? "bg-soil-100 hover:bg-soil-100/80" : "bg-mint-50 hover:bg-mint-100/70"
        }`}
      >
        <p className="flex items-center gap-2 text-3xl font-extrabold">
          {tone === "warn" && <TriangleAlert aria-hidden="true" className="size-6 text-soil-800" />}
          {value}
        </p>
        <p className="mt-1 text-sm font-medium text-stone-600">{label}</p>
      </Link>
    </li>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" className="mt-8">
      <p role="status" className="sr-only">
        Loading dashboard…
      </p>
      <div aria-hidden="true" className="animate-pulse">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-mint-50" />
          ))}
        </div>
        <div className="mt-10 h-7 w-48 rounded-lg bg-stone-200" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-mint-50" />
          ))}
        </div>
      </div>
    </div>
  );
}
