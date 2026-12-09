import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createTree } from "@/app/dashboard/tree-actions";
import { AddTreeForm } from "@/components/dashboard/AddTreeForm";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { getEditableProject } from "@/lib/dashboard";
import { ethiopiaToday } from "@/lib/tree-form";

export const metadata: Metadata = {
  title: "Tag a tree",
  robots: { index: false },
};

export default function NewTreePage({ params }: PageProps<"/dashboard/projects/[slug]/trees/new">) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<p role="status" className="text-stone-600">Loading form…</p>}>
        <NewTree params={params} />
      </Suspense>
    </div>
  );
}

async function NewTree({ params }: Pick<PageProps<"/dashboard/projects/[slug]/trees/new">, "params">) {
  await connection(); // the request id below must be unique per visit, never prerendered
  const { slug } = await params;
  const project = await getEditableProject(slug);
  if (!project) notFound();

  return (
    <>
      <DashboardHeader title="Tag a tree">
        <Link
          href={`/dashboard/projects/${project.slug}`}
          className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-600 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> {project.name}
        </Link>
        <p className="text-sm text-stone-600">
          The tree gets the next free code (EGX-TR-…) and its own public page with a printable QR tag.
        </p>
      </DashboardHeader>
      <div className="mt-8">
        <AddTreeForm
          action={createTree}
          requestId={crypto.randomUUID()}
          projectId={project.id}
          projectSlug={project.slug}
          projectPlace={project.location_name}
          initial={{
            species_common: "",
            species_scientific: "",
            planted_on: ethiopiaToday(),
            plot: "",
            lat: project.lat.toFixed(5),
            lng: project.lng.toFixed(5),
            contributor: "",
            status: "seedling",
          }}
        />
      </div>
    </>
  );
}
