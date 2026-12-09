import { Info, QrCode } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { healthLabel } from "@/components/trees/HealthBadge";
import { TreeCard } from "@/components/trees/TreeCard";
import { TreeCodeForm } from "@/components/trees/TreeCodeForm";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { listTrees } from "@/lib/trees";
import { TREE_HEALTH_VALUES, type TreeHealth } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tagged trees",
  description: "Every QR-tagged tree with its latest observed health. Demo data.",
};

/** The tree that "See what a scan shows" opens, for reviewers without a phone at hand. */
const FEATURED_TREE_CODE = "EGX-TR-0001";

export default function TreesPage({ searchParams }: PageProps<"/trees">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Tagged trees</h1>
        <p className="mt-3 text-lg text-stone-600">
          Every tree with an E-GOX tag has its own page: species, where it grows, who planted it and how its
          health has changed since planting.
        </p>
      </header>

      <section
        aria-labelledby="find-heading"
        className="mt-8 grid gap-6 rounded-2xl bg-mint-50 p-5 sm:p-6 md:grid-cols-[1fr_auto] md:items-end"
      >
        <div>
          <h2 id="find-heading" className="sr-only">
            Find a tree
          </h2>
          <Suspense fallback={<TreeCodeForm />}>
            <TreeSearch />
          </Suspense>
        </div>
        <div className="md:text-right">
          <p className="mb-2 text-sm text-stone-600">No phone or tag at hand?</p>
          <ButtonLink href={`/trees/${FEATURED_TREE_CODE}`} variant="secondary" className="w-full bg-white md:w-auto">
            <QrCode aria-hidden="true" className="size-4" /> See what a scan shows
          </ButtonLink>
        </div>
      </section>

      <Suspense fallback={<TreeGridSkeleton />}>
        <TreeResults searchParams={searchParams} />
      </Suspense>

      <p className="mt-10 flex items-start gap-2 text-sm text-stone-600">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Demo data: illustrative records, not official or verified ones.
      </p>
    </div>
  );
}

/** The tree search, with every tagged tree as a searchable option. */
async function TreeSearch() {
  const trees = await listTrees();
  return (
    <TreeCodeForm
      trees={trees.map((t) => ({
        value: t.code,
        label: `${t.code} · ${t.species_common}`,
        hint: [t.species_scientific, t.location_name, t.project_name].filter(Boolean).join(" · "),
      }))}
    />
  );
}

async function TreeResults({ searchParams }: { searchParams: PageProps<"/trees">["searchParams"] }) {
  const params = await searchParams;
  const requested = typeof params.health === "string" ? params.health : undefined;
  // Unknown values (typos, old links) fall back to showing every tree.
  const health = TREE_HEALTH_VALUES.includes(requested as TreeHealth) ? (requested as TreeHealth) : null;

  const trees = await listTrees();
  const visible = health ? trees.filter((t) => t.latest?.health === health) : trees;
  const countFor = (value: TreeHealth) => trees.filter((t) => t.latest?.health === value).length;

  return (
    <section aria-labelledby="results-heading" className="mt-10">
      <h2 id="results-heading" className="sr-only">
        Trees
      </h2>

      <nav aria-label="Filter by latest health">
        <ul className="flex flex-wrap gap-2">
          <FilterChip href="/trees" active={health === null} label="All" count={trees.length} />
          {TREE_HEALTH_VALUES.map((value) => (
            <FilterChip
              key={value}
              href={`/trees?health=${value}`}
              active={health === value}
              label={healthLabel(value)}
              count={countFor(value)}
            />
          ))}
        </ul>
      </nav>

      <p role="status" className="mt-4 text-sm text-stone-600">
        {health
          ? `${visible.length} of ${trees.length} trees ${visible.length === 1 ? "is" : "are"} currently ${healthLabel(health).toLowerCase()}.`
          : `${trees.length} tagged trees.`}
      </p>

      {visible.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((tree) => (
            <li key={tree.code}>
              <TreeCard tree={tree} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-stone-200 p-8 text-center">
          <p className="font-semibold">
            No trees are currently {health ? healthLabel(health).toLowerCase() : "tagged"}.
          </p>
          <Link href="/trees" className="mt-3 inline-flex min-h-11 items-center font-semibold text-forest-600 underline">
            Show all trees
          </Link>
        </div>
      )}
    </section>
  );
}

function FilterChip({ href, active, label, count }: { href: string; active: boolean; label: string; count: number }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        scroll={false}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
          active
            ? "border-forest-600 bg-forest-600 text-white"
            : "border-stone-200 bg-white text-ink-900 hover:border-forest-600"
        }`}
      >
        {label}
        <span className={active ? "text-mint-100" : "text-stone-600"}>{count}</span>
      </Link>
    </li>
  );
}

function TreeGridSkeleton() {
  return (
    <div className="mt-10" aria-busy="true">
      <p role="status" className="sr-only">
        Loading trees…
      </p>
      <div aria-hidden="true" className="animate-pulse">
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-11 w-24 rounded-full bg-stone-200" />
          ))}
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-mint-50" />
          ))}
        </div>
      </div>
    </div>
  );
}
