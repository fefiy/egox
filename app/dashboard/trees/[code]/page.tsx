import { ArrowLeft, CircleCheck, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddCheckForm } from "@/components/dashboard/AddCheckForm";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { StatusChangeDialog } from "@/components/dashboard/StatusChangeDialog";
import { HealthBadge } from "@/components/trees/HealthBadge";
import { TREE_STATUS_LABEL, TREE_STATUS_VALUES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { normalizeTreeCode } from "@/lib/tree-code";
import { ethiopiaToday } from "@/lib/tree-form";
import { getTreeProfile } from "@/lib/trees";

export const metadata: Metadata = {
  title: "Manage tree",
  robots: { index: false },
};

const TREE_STATUS_OPTIONS = TREE_STATUS_VALUES.map((value) => ({ value, label: TREE_STATUS_LABEL[value] }));

export default function ManageTreePage({ params, searchParams }: PageProps<"/dashboard/trees/[code]">) {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <Suspense fallback={<p role="status" className="text-stone-600">Loading tree…</p>}>
        <ManageTree params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ManageTree({
  params,
  searchParams,
}: Pick<PageProps<"/dashboard/trees/[code]">, "params" | "searchParams">) {
  const [{ code: rawCode }, query] = await Promise.all([params, searchParams]);
  const code = normalizeTreeCode(decodeURIComponent(rawCode));
  const tree = code ? await getTreeProfile(code) : null;
  if (!tree) notFound();

  // A fresh idempotency key per render; the page re-renders after each successful save.
  const requestId = crypto.randomUUID();
  // Ethiopia's date, like the planting date: in UTC, a tree planted "today" after 21:00 UTC couldn't get a check.
  const today = ethiopiaToday();
  const latest = tree.checks[0];

  return (
    <>
      <DashboardHeader title={tree.species_common}>
        <Link
          href="/dashboard/trees"
          className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-600 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> All trees
        </Link>
        <p className="text-sm font-semibold text-stone-600">Manage tree · {tree.code}</p>
      </DashboardHeader>

      {query.saved === "created" && (
        <div role="status" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mint-100 p-4 text-forest-800">
          <p className="flex items-center gap-2 font-medium">
            <CircleCheck aria-hidden="true" className="size-5 shrink-0" /> Tree {tree.code} tagged. Its public page and QR
            code are live.
          </p>
          <Link href={`/trees/${tree.code}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline">
            Open public page to print the tag <ExternalLink aria-hidden="true" className="size-4" />
          </Link>
        </div>
      )}

      <section aria-labelledby="summary-heading" className="mt-6 rounded-2xl bg-mint-50 p-5">
        <h2 id="summary-heading" className="sr-only">Summary</h2>
        <dl className="grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-stone-600">Latest health</dt>
            <dd className="mt-1">
              {latest ? (
                <span className="flex flex-wrap items-center gap-2">
                  <HealthBadge health={latest.health} />
                  <span className="text-sm text-stone-600">{formatDate(latest.checked_on)}</span>
                </span>
              ) : (
                "No checks yet"
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-stone-600">Status</dt>
            <dd className="mt-1 flex items-center gap-1 font-semibold">
              {TREE_STATUS_LABEL[tree.status]}
              <StatusChangeDialog
                entity="tree"
                id={tree.id}
                slug={tree.code}
                name={`${tree.species_common} (${tree.code})`}
                current={tree.status}
                options={TREE_STATUS_OPTIONS}
              />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-stone-600">Project</dt>
            <dd className="mt-1 font-semibold break-words">{tree.project.name}</dd>
          </div>
        </dl>
        <Link
          href={`/trees/${tree.code}`}
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-forest-600 hover:underline"
        >
          View public page <ExternalLink aria-hidden="true" className="size-4" />
        </Link>
      </section>

      <section aria-labelledby="add-check-heading" className="mt-10">
        <h2 id="add-check-heading" className="text-xl font-bold">Add monitoring check</h2>
        <p className="mt-1 mb-4 text-stone-600">Appears on the public tree page as soon as it&apos;s saved.</p>
        <AddCheckForm
          treeId={tree.id}
          code={tree.code}
          requestId={requestId}
          plantedOn={tree.planted_on}
          today={today}
          defaultHealth={latest?.health ?? "healthy"}
        />
      </section>

      <section aria-labelledby="recent-heading" className="mt-10">
        <h2 id="recent-heading" className="text-xl font-bold">Recent checks</h2>
        {tree.checks.length === 0 ? (
          <p className="mt-2 text-stone-600">No checks recorded yet.</p>
        ) : (
          <ol className="mt-3 divide-y divide-stone-200 rounded-2xl border border-stone-200">
            {tree.checks.slice(0, 5).map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 p-4">
                <span className="font-semibold">{formatDate(c.checked_on)}</span>
                <HealthBadge health={c.health} />
                {c.height_cm !== null && <span className="text-stone-600">{c.height_cm} cm</span>}
                {c.note && <span className="w-full text-sm text-stone-600">{c.note}</span>}
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
