"use client";

import { ChevronRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusChangeDialog } from "@/components/dashboard/StatusChangeDialog";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { FormSelect } from "@/components/ui/FormSelect";
import {
  CATEGORY_LABEL,
  PROJECT_CATEGORY_VALUES,
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_VALUES,
} from "@/lib/constants";
import type { DashboardProject } from "@/lib/dashboard";
import { formatDate } from "@/lib/format";

const PROJECT_STATUS_OPTIONS = PROJECT_STATUS_VALUES.map((value) => ({
  value,
  label: PROJECT_STATUS_LABEL[value],
}));

export function ProjectRecordsClient({
  projects,
  initialStatus = "",
  initialCategory = "",
}: {
  projects: DashboardProject[];
  initialStatus?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(
    PROJECT_STATUS_VALUES.includes(initialStatus as (typeof PROJECT_STATUS_VALUES)[number]) ? initialStatus : "",
  );
  const [category, setCategory] = useState(
    PROJECT_CATEGORY_VALUES.includes(initialCategory as (typeof PROJECT_CATEGORY_VALUES)[number])
      ? initialCategory
      : "",
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (status && p.status !== status) return false;
      if (category && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        CATEGORY_LABEL[p.category].toLowerCase().includes(q)
      );
    });
  }, [projects, query, status, category]);

  const hasFilters = Boolean(query.trim() || status || category);

  function clearFilters() {
    setQuery("");
    setStatus("");
    setCategory("");
  }

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="project-search" className="block text-sm font-semibold text-stone-600">
            Search projects
          </label>
          <div className="relative mt-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-600"
            />
            <input
              id="project-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name or region…"
              className="min-h-11 w-full rounded-xl border border-stone-200 bg-white pr-3 pl-9 text-sm text-ink-900 placeholder:text-stone-600 focus:border-forest-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex">
          <div className="sm:min-w-40">
            <label htmlFor="project-status-filter" className="block text-sm font-semibold text-stone-600">
              Status
            </label>
            <FormSelect
              id="project-status-filter"
              value={status}
              isClearable
              isSearchable={false}
              placeholder="All statuses"
              options={PROJECT_STATUS_VALUES.map((v) => ({ value: v, label: PROJECT_STATUS_LABEL[v] }))}
              onChange={setStatus}
            />
          </div>

          <div className="sm:min-w-48">
            <label htmlFor="project-category-filter" className="block text-sm font-semibold text-stone-600">
              Category
            </label>
            <FormSelect
              id="project-category-filter"
              value={category}
              isClearable
              isSearchable={false}
              placeholder="All categories"
              options={PROJECT_CATEGORY_VALUES.map((v) => ({ value: v, label: CATEGORY_LABEL[v] }))}
              onChange={setCategory}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-stone-600">
        <p aria-live="polite">
          Showing <span className="font-semibold text-ink-900">{filtered.length}</span> of {projects.length} projects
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
          <p className="font-semibold text-ink-900">No projects match those filters.</p>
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
            <caption className="sr-only">Projects</caption>
            <thead className="text-sm text-stone-600">
              <tr className="border-b border-stone-200">
                <th scope="col" className="py-3 pr-4 font-semibold">Name</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Category</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Region</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Status</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Updated</th>
                <th scope="col" className="py-3 font-semibold"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-stone-200 align-middle">
                  <th scope="row" className="max-w-xs py-3 pr-4 font-semibold break-words">
                    <Link href={`/dashboard/projects/${p.slug}`} className="inline-flex min-h-11 items-center hover:underline">
                      {p.name}
                    </Link>
                  </th>
                  <td className="py-3 pr-4">{CATEGORY_LABEL[p.category]}</td>
                  <td className="py-3 pr-4">{p.region}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-1">
                      <ProjectStatusBadge status={p.status} />
                      <StatusChangeDialog
                        entity="project"
                        id={p.id}
                        slug={p.slug}
                        name={p.name}
                        current={p.status}
                        options={PROJECT_STATUS_OPTIONS}
                      />
                    </div>
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">{formatDate(p.updated_at.slice(0, 10))}</td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/dashboard/projects/${p.slug}`}
                      aria-label={`Edit ${p.name}`}
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
                    >
                      Edit <ChevronRight aria-hidden="true" className="size-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="mt-3 space-y-3 md:hidden">
            {filtered.map((p) => (
              <li key={p.id} className="rounded-2xl border border-stone-200 p-4">
                <p className="font-semibold break-words">{p.name}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {CATEGORY_LABEL[p.category]} · {p.region} · updated {formatDate(p.updated_at.slice(0, 10))}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1">
                    <ProjectStatusBadge status={p.status} />
                    <StatusChangeDialog
                      entity="project"
                      id={p.id}
                      slug={p.slug}
                      name={p.name}
                      current={p.status}
                      options={PROJECT_STATUS_OPTIONS}
                    />
                  </span>
                  <Link
                    href={`/dashboard/projects/${p.slug}`}
                    aria-label={`Edit ${p.name}`}
                    className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-semibold text-forest-600 hover:underline"
                  >
                    Edit <ChevronRight aria-hidden="true" className="size-4" />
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
