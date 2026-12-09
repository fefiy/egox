import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createProject } from "@/app/dashboard/project-actions";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProjectForm } from "@/components/dashboard/ProjectForm";
import { EMPTY_PROJECT_VALUES } from "@/lib/project-form";

export const metadata: Metadata = {
  title: "New project",
  robots: { index: false },
};

export default function NewProjectPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <DashboardHeader title="New project">
        <Link
          href="/dashboard/projects"
          className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-600 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> All projects
        </Link>
      </DashboardHeader>
      <div className="mt-8">
        <Suspense
          fallback={
            <p role="status" className="text-stone-600">
              Loading form…
            </p>
          }
        >
          <NewProjectForm />
        </Suspense>
      </div>
    </div>
  );
}

async function NewProjectForm() {
  await connection(); // the request id below must be unique per visit, never prerendered
  return (
    <ProjectForm
      mode="create"
      action={createProject}
      initial={EMPTY_PROJECT_VALUES}
      requestId={crypto.randomUUID()}
    />
  );
}
