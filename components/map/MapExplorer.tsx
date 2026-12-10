"use client";

import { ArrowRight, List, Map as MapIcon, MapPin, TriangleAlert, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CategoryBadge } from "@/components/projects/CategoryBadge";
import { CATEGORY_STYLE } from "@/components/projects/category";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";
import { CATEGORY_LABEL, PROJECT_CATEGORY_VALUES } from "@/lib/constants";
import type { MapProject } from "@/lib/projects";
import type { ProjectCategory } from "@/lib/types";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex size-full animate-pulse items-center justify-center bg-mint-50 text-stone-600">Loading map…</div>
  ),
});

type Props = { projects: MapProject[]; initialSlug: string | null };

/**
 * Map + list share one selection: picking a marker or a list item highlights the marker, flies to it
 * and shows the project card. The selection is kept in the URL (?project=slug) so it can be shared.
 * The list is the keyboard path; category chips filter both views.
 */
export function MapExplorer({ projects, initialSlug }: Props) {
  const router = useRouter();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    projects.some((p) => p.slug === initialSlug) ? initialSlug : null,
  );
  // Categories picked with the chips. None picked = show every project.
  const [chosen, setChosen] = useState<Set<ProjectCategory>>(new Set());
  const [view, setView] = useState<"map" | "list">("map");
  const [tilesFailed, setTilesFailed] = useState(false);

  const visible = chosen.size === 0 ? projects : projects.filter((p) => chosen.has(p.category));
  const selected = visible.find((p) => p.slug === selectedSlug) ?? null;
  const categories = PROJECT_CATEGORY_VALUES.filter((c) => projects.some((p) => p.category === c));

  function select(slug: string | null, from: "map" | "list") {
    setSelectedSlug(slug);
    router.replace(slug ? `/map?project=${slug}` : "/map", { scroll: false });
    if (slug && from === "list") setView("map"); // on phones, show where it is
  }

  function toggleCategory(category: ProjectCategory) {
    setChosen((current) => {
      const next = new Set(current);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  return (
    <div className="mt-6">
      {/* Phones: the chips scroll sideways; a fade on the right edge shows there is more. */}
      <div className="relative -mx-4 sm:mx-0">
        <div role="group" aria-label="Filter by category" className="flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            aria-pressed={chosen.size === 0}
            onClick={() => setChosen(new Set())}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
              chosen.size === 0 ? "border-forest-600 bg-forest-600 text-white" : "border-stone-200 bg-white text-ink-900 hover:border-forest-600"
            }`}
          >
            All
          </button>
          {categories.map((c) => {
            const { icon: Icon, hex } = CATEGORY_STYLE[c];
            const on = chosen.has(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => toggleCategory(c)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
                  on ? "border-forest-600 bg-forest-600 text-white" : "border-stone-200 bg-white text-ink-900 hover:border-forest-600"
                }`}
              >
                <span aria-hidden="true" className="size-3 rounded-full ring-2 ring-white" style={{ background: hex }} />
                <Icon aria-hidden="true" className="size-4" />
                {CATEGORY_LABEL[c]}
              </button>
            );
          })}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-cream-50 via-cream-50/80 to-transparent sm:hidden" />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-stone-600">
          Showing {visible.length} of {projects.length} projects
          {selected && <span className="sr-only">. Selected: {selected.name}, {selected.location_name}.</span>}
        </p>
        <div role="group" aria-label="View" className="inline-flex rounded-xl border border-stone-200 p-1 lg:hidden">
          {(["map", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold ${
                view === v ? "bg-forest-600 text-white" : "text-ink-900"
              }`}
            >
              {v === "map" ? <MapIcon aria-hidden="true" className="size-4" /> : <List aria-hidden="true" className="size-4" />}
              {v === "map" ? "Map" : "List"}
            </button>
          ))}
        </div>
      </div>

      <div className={`relative mt-4 grid gap-4 lg:grid-cols-[22rem_1fr] ${view === "list" ? "max-lg:min-h-[60vh] max-lg:overflow-hidden" : ""}`}>
        <section aria-labelledby="map-list-heading" className={`${view === "list" ? "block" : "hidden"} lg:block`}>
          <h2 id="map-list-heading" className="sr-only">
            Projects on the map
          </h2>
          <ul className="space-y-2 lg:h-[max(28rem,calc(100dvh-23rem))] lg:overflow-y-auto lg:pr-1">
            {visible.map((p) => {
              const isSelected = p.slug === selected?.slug;
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => select(p.slug, "list")}
                    className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                      isSelected ? "border-forest-600 bg-mint-50 ring-2 ring-forest-600" : "border-stone-200 bg-white hover:border-forest-600"
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 size-3 shrink-0 rounded-full ring-2 ring-white"
                        style={{ background: CATEGORY_STYLE[p.category].hex }}
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold break-words">{p.name}</span>
                        <span className="mt-0.5 block text-sm text-stone-600">
                          {CATEGORY_LABEL[p.category]} · {p.location_name.split(",")[0]}, {p.region}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-label="Map of projects"
          className={`${view === "map" ? "" : "max-lg:invisible max-lg:absolute max-lg:inset-x-0 max-lg:top-0"} relative isolate h-[60vh] overflow-hidden rounded-2xl border border-stone-200 lg:block lg:h-[max(28rem,calc(100dvh-23rem))]`}
        >
          <MapView
            projects={visible}
            selectedSlug={selected?.slug ?? null}
            onSelect={(slug) => select(slug, "map")}
            onTilesFailed={() => setTilesFailed(true)}
          />
          {tilesFailed && (
            <p role="alert" className="absolute inset-x-3 top-3 z-[1000] flex items-start gap-2 rounded-xl bg-white p-3 text-sm shadow-md">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-soil-600" />
              The map background couldn&apos;t load. Every project is still in the list.
            </p>
          )}
          {selected && (
            <div className="absolute bottom-3 left-3 z-[1000] hidden w-80 lg:block">
              <SelectedProjectCard project={selected} onClose={() => select(null, "map")} />
            </div>
          )}
        </section>
      </div>

      {/* On phones the List view hides the map with visibility only, so Leaflet keeps its real size. */}
      {/* Phones: render the selected project inline below the map so it never covers the footer or chat button. */}
      {selected && view === "map" && (
        <div className="mt-3 lg:hidden">
          <SelectedProjectCard project={selected} onClose={() => select(null, "map")} />
        </div>
      )}
    </div>
  );
}

function SelectedProjectCard({ project, onClose }: { project: MapProject; onClose: () => void }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold break-words">{project.name}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="-mt-1 -mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-stone-600 hover:bg-mint-50"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <CategoryBadge category={project.category} />
        <ProjectStatusBadge status={project.status} />
      </div>
      <p className="mt-2 flex items-start gap-1.5 text-sm">
        <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest-600" />
        <span className="break-words">
          {project.location_name} · {project.region}
        </span>
      </p>
      <Link href={`/projects/${project.slug}`} className={`${buttonBase} ${buttonStyles.primary} mt-3 w-full`}>
        View project <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </div>
  );
}
