import { Info } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { MapExplorer } from "@/components/map/MapExplorer";
import { listMapProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Climate map",
  description:
    "Where green initiatives are happening across Ethiopia. Demo data.",
};

export default function MapPage({ searchParams }: PageProps<"/map">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">Climate map</h1>
          <p className="mt-3 text-lg text-stone-600">
            Where green initiatives are happening across Ethiopia. Pick a
            project on the map or in the list to see what it is and how
            it&apos;s going.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-mint-50 px-3 py-1 text-sm text-stone-600">
          <Info aria-hidden="true" className="size-4" /> Demo data
        </p>
      </header>
      <Suspense fallback={<MapSkeleton />}>
        <MapContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MapContent({
  searchParams,
}: {
  searchParams: PageProps<"/map">["searchParams"];
}) {
  const [params, projects] = await Promise.all([
    searchParams,
    listMapProjects(),
  ]);
  const slug = typeof params.project === "string" ? params.project : null;
  return <MapExplorer projects={projects} initialSlug={slug} />;
}

function MapSkeleton() {
  return (
    <div aria-busy="true" className="mt-6">
      <p role="status" className="sr-only">
        Loading map…
      </p>
      <div aria-hidden="true" className="animate-pulse">
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-11 w-32 rounded-full bg-stone-200" />
          ))}
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-[22rem_1fr]">
          <div className="hidden h-[70vh] rounded-2xl bg-mint-50 lg:block" />
          <div className="h-[60vh] rounded-2xl bg-mint-50 lg:h-[70vh]" />
        </div>
      </div>
    </div>
  );
}
