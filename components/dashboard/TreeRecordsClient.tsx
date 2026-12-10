"use client";

import { ChevronRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { HealthBadge } from "@/components/trees/HealthBadge";
import { TREE_STATUS_LABEL } from "@/lib/constants";
import type { DashboardTree } from "@/lib/dashboard";
import { formatDate } from "@/lib/format";

type HealthFilter = "" | "attention" | "healthy" | "stressed" | "critical";

const HEALTH_FILTERS: { value: HealthFilter; label: string }[] = [
  { value: "", label: "All" },
  { value: "attention", label: "Needs attention" },
  { value: "healthy", label: "Healthy" },
  { value: "stressed", label: "Stressed" },
  { value: "critical", label: "Critical" },
];

export function TreeRecordsClient({
  trees,
  initialHealth = "",
}: {
  trees: DashboardTree[];
  initialHealth?: string;
}) {
  const [query, setQuery] = useState("");
  const validInitial = HEALTH_FILTERS.some((f) => f.value === initialHealth) ? (initialHealth as HealthFilter) : "";
  const [health, setHealth] = useState<HealthFilter>(validInitial);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trees.filter((t) => {
      const latestHealth = t.latest?.health;
      if (health === "attention") {
        if (latestHealth !== "stressed" && latestHealth !== "critical") return false;
      } else if (health && latestHealth !== health) {
        return false;
      }
      if (!q) return true;
      return (
        t.code.toLowerCase().includes(q) ||
        t.species_common.toLowerCase().includes(q) ||
        t.project_name.toLowerCase().includes(q)
      );
    });
  }, [trees, query, health]);

  const hasFilters = Boolean(query.trim() || health);

  function clearFilters() {
    setQuery("");
    setHealth("");
  }

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <label htmlFor="tree-search" className="block text-sm font-semibold text-stone-600">
            Search trees
          </label>
          <div className="relative mt-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-600"
            />
            <input
              id="tree-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Code, species, or project…"
              className="min-h-11 w-full rounded-xl border border-stone-200 bg-white pr-3 pl-9 text-sm text-ink-900 placeholder:text-stone-600 focus:border-forest-600 focus:outline-none"
            />
          </div>
        </div>

        <div role="group" aria-label="Filter by latest health" className="flex flex-wrap gap-1.5">
          {HEALTH_FILTERS.map((f) => {
            const active = health === f.value;
            return (
              <button
                key={f.label}
                type="button"
                aria-pressed={active}
                onClick={() => setHealth(f.value)}
                className={`min-h-11 rounded-full px-3.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-forest-950 text-white"
                    : "bg-mint-50 text-ink-900 hover:bg-mint-100"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-stone-600">
        <p aria-live="polite">
          Showing <span className="font-semibold text-ink-900">{filtered.length}</span> of {trees.length} tagged trees
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
          >
            <X aria-hidden="true" className="size-4" /> Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-stone-200 p-8 text-center">
          <p className="font-semibold text-ink-900">No tagged trees match those filters.</p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-mint-100 px-4 text-sm font-semibold text-forest-800 hover:bg-mint-50"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <table className="mt-3 hidden w-full text-left md:table">
            <caption className="sr-only">Tagged trees</caption>
            <thead className="text-sm text-stone-600">
              <tr className="border-b border-stone-200">
                <th scope="col" className="py-3 pr-4 font-semibold">Tree</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Project</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Latest health</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Status</th>
                <th scope="col" className="py-3 font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b border-stone-200 align-middle">
                  <th scope="row" className="py-3 pr-4 font-semibold">
                    {t.species_common}
                    <span className="block text-sm font-normal whitespace-nowrap text-stone-600">{t.code}</span>
                  </th>
                  <td className="max-w-56 py-3 pr-4 break-words">{t.project_name}</td>
                  <td className="py-3 pr-4">
                    {t.latest ? (
                      <span className="flex flex-wrap items-center gap-2">
                        <HealthBadge health={t.latest.health} />
                        <span className="text-sm text-stone-600">{formatDate(t.latest.checked_on)}</span>
                      </span>
                    ) : (
                      <span className="text-stone-600">No checks yet</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">{TREE_STATUS_LABEL[t.status]}</td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/dashboard/trees/${t.code}`}
                      aria-label={`Manage ${t.species_common}, ${t.code}`}
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
                    >
                      Manage <ChevronRight aria-hidden="true" className="size-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="mt-3 space-y-3 md:hidden">
            {filtered.map((t) => (
              <li key={t.id} className="rounded-2xl border border-stone-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{t.species_common}</p>
                    <p className="text-sm text-stone-600">
                      {t.code} · {TREE_STATUS_LABEL[t.status]}
                    </p>
                  </div>
                  {t.latest && <HealthBadge health={t.latest.health} />}
                </div>
                <p className="mt-1 text-sm break-words text-stone-600">{t.project_name}</p>
                <div className="mt-2">
                  <Link
                    href={`/dashboard/trees/${t.code}`}
                    aria-label={`Manage ${t.species_common}, ${t.code}`}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
                  >
                    Manage <ChevronRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
