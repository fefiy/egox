import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { TreeRecordsClient } from "@/components/dashboard/TreeRecordsClient";
import { listDashboardTrees } from "@/lib/dashboard";

export const metadata: Metadata = {
  title: "Trees · Dashboard",
  robots: { index: false },
};

export default function DashboardTreesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <DashboardHeader title="Tagged trees">
        <p className="text-sm font-semibold text-stone-600">Admin</p>
      </DashboardHeader>

      <Suspense fallback={<p role="status" className="mt-6 text-stone-600">Loading trees…</p>}>
        <TreesContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TreesContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, trees] = await Promise.all([searchParams, listDashboardTrees()]);
  const initialHealth = typeof params.health === "string" ? params.health : "";
  return <TreeRecordsClient key={initialHealth} trees={trees} initialHealth={initialHealth} />;
}
