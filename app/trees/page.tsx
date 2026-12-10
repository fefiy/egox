import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { healthLabel } from "@/components/trees/HealthBadge";
import { TreeCard } from "@/components/trees/TreeCard";
import { TreeProjectFilter } from "@/components/trees/TreeProjectFilter";
import { TreeSearch } from "@/components/trees/TreeSearch";
import { normalizeTreeCode } from "@/lib/tree-code";
import { listTrees } from "@/lib/trees";
import { TREE_HEALTH_VALUES, type TreeHealth, type TreeSummary } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tagged trees",
  description: "Every QR-tagged tree with its latest observed health.",
};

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

      <Suspense fallback={<TreeGridSkeleton />}>
        <TreeResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** A tree matches a search term if its code, species, place or project contains it (codes may be typed loosely). */
function matchesTerm(tree: TreeSummary, term: string): boolean {
  const code = normalizeTreeCode(term);
  if (code) return tree.code === code;
  const haystack = [tree.code, tree.species_common, tree.species_scientific ?? "", tree.location_name, tree.project_name]
    .join(" ")
    .toLowerCase();
  return haystack.includes(term.toLowerCase());
}

/** Search options: each tree, each species and each place (the part of the location before the comma). */
function searchGroups(trees: TreeSummary[]) {
  const unique = (values: string[]) => Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  return [
    {
      label: "Trees",
      options: trees.map((t) => ({ value: t.code, label: `${t.code} · ${t.species_common}`, hint: t.location_name })),
    },
    { label: "Species", options: unique(trees.map((t) => t.species_common)).map((s) => ({ value: s, label: s })) },
    {
      label: "Places",
      options: unique(trees.map((t) => t.location_name.split(",")[0].trim())).map((p) => ({ value: p, label: p })),
    },
  ];
}

function treesHref(health: TreeHealth | null, project: string | null, terms: string[] = []) {
  const params = new URLSearchParams();
  for (const term of terms) params.append("q", term);
  if (health) params.set("health", health);
  if (project) params.set("project", project);
  const query = params.toString();
  return query ? `/trees?${query}` : "/trees";
}

async function TreeResults({ searchParams }: { searchParams: PageProps<"/trees">["searchParams"] }) {
  const params = await searchParams;
  const requestedHealth = typeof params.health === "string" ? params.health : undefined;
  const requestedProject = typeof params.project === "string" ? params.project : undefined;
  const terms = (Array.isArray(params.q) ? params.q : params.q ? [params.q] : [])
    .map((t) => t.trim())
    .filter((t, i, all) => t.length > 0 && t.length <= 80 && all.indexOf(t) === i)
    .slice(0, 12);
  // Unknown values (typos, old links) fall back to showing every tree.
  const health = TREE_HEALTH_VALUES.includes(requestedHealth as TreeHealth) ? (requestedHealth as TreeHealth) : null;

  const trees = await listTrees();
  const projectNames = Array.from(new Set(trees.map((t) => t.project_name))).sort((a, b) => a.localeCompare(b));
  const project = requestedProject && projectNames.includes(requestedProject) ? requestedProject : null;

  // Several search terms widen the result (any of them); project and health then narrow it.
  const searched = terms.length > 0 ? trees.filter((t) => terms.some((term) => matchesTerm(t, term))) : trees;
  const byProject = project ? searched.filter((t) => t.project_name === project) : searched;
  const visible = health ? byProject.filter((t) => t.latest?.health === health) : byProject;
  const countFor = (value: TreeHealth) => byProject.filter((t) => t.latest?.health === value).length;

  return (
    <section aria-labelledby="results-heading" className="mt-10">
      <h2 id="results-heading" className="sr-only">
        Trees
      </h2>

      <TreeSearch groups={searchGroups(trees)} selected={terms} health={health} project={project} />

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by latest health">
          <ul className="flex flex-wrap gap-2">
            <FilterChip href={treesHref(null, project, terms)} active={health === null} label="All" count={byProject.length} />
            {TREE_HEALTH_VALUES.map((value) => (
              <FilterChip
                key={value}
                href={treesHref(value, project, terms)}
                active={health === value}
                label={healthLabel(value)}
                count={countFor(value)}
              />
            ))}
          </ul>
        </nav>

        <TreeProjectFilter projects={projectNames} selected={project} health={health} terms={terms} />
      </div>

      <p role="status" className="mt-4 text-sm text-stone-600">
        {health || project || terms.length > 0
          ? `Showing ${visible.length} of ${trees.length} tagged trees${project ? ` in ${project}` : ""}${
              health ? ` (${healthLabel(health).toLowerCase()})` : ""
            }.`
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
            {terms.length > 0
              ? "No tagged tree matches your search."
              : `No trees are currently ${health ? healthLabel(health).toLowerCase() : "tagged"}.`}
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
        <span className={`tabular-nums ${active ? "text-mint-100" : "text-stone-600"}`}>{count}</span>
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
