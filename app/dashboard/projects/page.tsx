import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProjectRecordsClient } from "@/components/dashboard/ProjectRecordsClient";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { listDashboardProjects } from "@/lib/dashboard";

export const metadata: Metadata = {
  title: "Projects · Dashboard",
  robots: { index: false },
};

export default function DashboardProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <DashboardHeader title="Projects">
        <p className="text-sm font-semibold text-stone-600">Admin</p>
      </DashboardHeader>

      <div className="mt-4 flex justify-end">
        <ButtonLink href="/dashboard/projects/new">
          <Plus aria-hidden="true" className="size-4" /> New project
        </ButtonLink>
      </div>

      <Suspense fallback={<p role="status" className="mt-6 text-stone-600">Loading projects…</p>}>
        <ProjectsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ProjectsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, projects] = await Promise.all([searchParams, listDashboardProjects()]);
  const initialStatus = typeof params.status === "string" ? params.status : "";
  const initialCategory = typeof params.category === "string" ? params.category : "";
  return (
    <ProjectRecordsClient
      key={`${initialStatus}-${initialCategory}`}
      projects={projects}
      initialStatus={initialStatus}
      initialCategory={initialCategory}
    />
  );
}
