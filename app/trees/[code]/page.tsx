import {
  ArrowLeft,
  CalendarDays,
  Info,
  MapPin,
  Settings2,
  Sprout,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { HealthBadge } from "@/components/trees/HealthBadge";
import { TreeCodeForm } from "@/components/trees/TreeCodeForm";
import { TREE_STATUS_LABEL } from "@/lib/constants";
import { GrowthSparkline } from "@/components/trees/GrowthSparkline";
import { TreeTag } from "@/components/trees/TreeTag";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatePanel } from "@/components/ui/StatePanel";
import { formatDate } from "@/lib/format";
import { normalizeTreeCode } from "@/lib/tree-code";
import { getTreeProfile } from "@/lib/trees";
import type { MonitoringCheck, TreeProfile } from "@/lib/types";

export async function generateMetadata({
  params,
}: PageProps<"/trees/[code]">): Promise<Metadata> {
  const { code } = await params;
  const normalized = normalizeTreeCode(decodeURIComponent(code));
  return { title: normalized ? `Tree ${normalized}` : "Tree not found" };
}

/**
 * Public tree profile — the page a tag's QR code opens.
 * Designed for someone standing next to the tree on a phone: "What tree is this, and is it OK?" comes first.
 */
export default function TreePage({ params }: PageProps<"/trees/[code]">) {
  return (
    <Suspense fallback={<TreeProfileSkeleton />}>
      <TreeProfileContent params={params} />
    </Suspense>
  );
}

async function TreeProfileContent({
  params,
}: {
  params: PageProps<"/trees/[code]">["params"];
}) {
  const { code: rawCode } = await params;
  const decoded = decodeURIComponent(rawCode);
  const code = normalizeTreeCode(decoded);

  if (!code) return <TreeNotFound code={decoded} />;
  // Loosely typed codes (egx-tr-1) go to the canonical URL, so shared links stay consistent.
  if (code !== decoded) redirect(`/trees/${code}`);

  const tree = await getTreeProfile(code);
  if (!tree) return <TreeNotFound code={code} />;

  return <TreeProfileView tree={tree} />;
}

function TreeProfileView({ tree }: { tree: TreeProfile }) {
  const latest = tree.checks[0];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/trees"
        data-print-hide
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-forest-600 hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> All tagged trees
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <article data-print-hide className="space-y-8">
          {/* 1. Identity + current condition: visible without scrolling on a phone. */}
          <header>
            <p className="text-sm font-semibold text-stone-600">
              Tagged tree · <span className="text-forest-800">{tree.code}</span>
            </p>
            <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">
              {tree.species_common}
            </h1>
            {tree.species_scientific && (
              <p className="text-lg text-stone-600 italic">
                {tree.species_scientific}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              {latest ? (
                <>
                  <HealthBadge health={latest.health} size="lg" />
                  <span className="text-stone-600">
                    checked {formatDate(latest.checked_on)}
                  </span>
                </>
              ) : (
                <span className="text-stone-600">
                  No health checks recorded yet.
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-stone-600">
              {TREE_STATUS_LABEL[tree.status]} · planted{" "}
              {formatDate(tree.planted_on)}
            </p>

            {latest?.note && (
              <blockquote className="mt-5 rounded-2xl bg-mint-50 p-4">
                <p className="text-sm font-semibold text-forest-800">
                  Latest observation
                </p>
                <p className="mt-1">“{latest.note}”</p>
                {latest.recorded_by && (
                  <footer className="mt-1 text-sm text-stone-600">
                    {latest.recorded_by} (fictional)
                  </footer>
                )}
              </blockquote>
            )}
          </header>

          {/* 2. Key facts. */}
          <section aria-labelledby="facts-heading">
            <h2 id="facts-heading" className="sr-only">
              Tree details
            </h2>
            <dl className="divide-y divide-stone-200 rounded-2xl border border-stone-200">
              <Fact
                icon={<MapPin className="size-5" />}
                label="Location"
                value={tree.location_name}
              />
              <Fact
                icon={<Sprout className="size-5" />}
                label="Project"
                value={
                  <Link
                    href={`/projects/${tree.project.slug}`}
                    className="inline-flex min-h-11 items-center text-forest-600 underline underline-offset-4"
                  >
                    {tree.project.name}
                  </Link>
                }
              />
              <Fact
                icon={<UserRound className="size-5" />}
                label="Planted by"
                value={
                  <>
                    {tree.contributor}{" "}
                    <span className="text-stone-600">
                      (fictional contributor)
                    </span>
                  </>
                }
              />
              <Fact
                icon={<CalendarDays className="size-5" />}
                label="Planted on"
                value={formatDate(tree.planted_on)}
              />
            </dl>
          </section>

          {/* 3. Growth over time (hidden until there are two height measurements). */}
          {tree.checks.filter((c) => c.height_cm !== null).length >= 2 && (
            <section aria-labelledby="growth-heading">
              <h2 id="growth-heading" className="text-xl font-bold">
                Growth
              </h2>
              <div className="mt-3 rounded-2xl border border-stone-200 p-4">
                <GrowthSparkline checks={tree.checks} />
              </div>
            </section>
          )}

          {/* 4. History: exact values for every check. */}
          <section aria-labelledby="history-heading">
            <h2 id="history-heading" className="text-xl font-bold">
              Monitoring history
            </h2>
            {tree.checks.length > 0 ? (
              <MonitoringHistory checks={tree.checks} />
            ) : (
              <p className="mt-3 text-stone-600">
                No checks have been recorded for this tree yet.
              </p>
            )}
          </section>
        </article>

        {/* 5. The tag itself: least important to someone who just scanned it, so it comes last on mobile. */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <TreeTag
            code={tree.code}
            speciesCommon={tree.species_common}
            speciesScientific={tree.species_scientific}
          />
        </aside>
      </div>

      <div
        data-print-hide
        className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-6"
      >
        <p className="flex items-start gap-2 text-sm text-stone-600">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Demo data: an illustrative record, not an official or verified one.
        </p>
        <Link
          href={`/dashboard/trees/${tree.code}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-600 hover:underline"
        >
          <Settings2 aria-hidden="true" className="size-4" /> Manage this tree
        </Link>
      </div>
    </div>
  );
}

function Fact({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex gap-3 p-4">
      <span aria-hidden="true" className="mt-0.5 text-forest-600">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-sm text-stone-600">{label}</dt>
        <dd className="font-medium break-words">{value}</dd>
      </div>
    </div>
  );
}

function MonitoringHistory({ checks }: { checks: MonitoringCheck[] }) {
  return (
    <ol className="mt-4 space-y-4 border-l-2 border-mint-100 pl-5">
      {checks.map((check) => (
        <li key={check.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute top-1.5 -left-[27px] size-3 rounded-full bg-leaf-500 ring-4 ring-white"
          />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <time dateTime={check.checked_on} className="font-semibold">
              {formatDate(check.checked_on)}
            </time>
            <HealthBadge health={check.health} />
            {check.height_cm !== null && (
              <span className="text-stone-600">{check.height_cm} cm tall</span>
            )}
          </div>
          {check.note && <p className="mt-1">{check.note}</p>}
          {check.recorded_by && (
            <p className="text-sm text-stone-600">
              Recorded by {check.recorded_by}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

function TreeNotFound({ code }: { code: string }) {
  return (
    <StatePanel
      icon={<Sprout aria-hidden="true" className="size-7" />}
      title="We couldn't find that tree"
      description={
        <>
          No tagged tree has the code{" "}
          <strong className="break-all text-ink-900">{code}</strong>. Check the
          code printed under the QR code and try again.
        </>
      }
      actions={
        <div className="flex w-full flex-col items-center gap-6">
          <TreeCodeForm defaultValue={code} />
          <ButtonLink href="/" variant="secondary">
            Go to the home page
          </ButtonLink>
        </div>
      }
    />
  );
}

function TreeProfileSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12"
      aria-busy="true"
    >
      <p role="status" className="sr-only">
        Loading tree profile…
      </p>
      <div aria-hidden="true" className="animate-pulse space-y-4">
        <div className="h-4 w-40 rounded bg-stone-200" />
        <div className="h-10 w-56 rounded-lg bg-stone-200" />
        <div className="h-8 w-48 rounded-full bg-mint-100" />
        <div className="h-24 rounded-2xl bg-mint-50" />
        <div className="h-48 rounded-2xl bg-mint-50" />
      </div>
    </div>
  );
}
