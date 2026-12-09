"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORY_STYLE } from "@/components/projects/category";
import {
  CATEGORY_LABEL,
  PROJECT_CATEGORY_VALUES,
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_VALUES,
} from "@/lib/constants";
import type { DashboardProject, DashboardTree } from "@/lib/dashboard";

type HealthSlice = {
  key: string;
  label: string;
  count: number;
  color: string;
  href: string;
};

export function DashboardCharts({
  projects,
  trees,
}: {
  projects: DashboardProject[];
  trees: DashboardTree[];
}) {
  const categoryCounts = PROJECT_CATEGORY_VALUES.map((category) => ({
    category,
    label: CATEGORY_LABEL[category],
    color: CATEGORY_STYLE[category].hex,
    count: projects.filter((p) => p.category === category).length,
  }));
  const maxCategory = Math.max(1, ...categoryCounts.map((c) => c.count));

  const statusCounts = PROJECT_STATUS_VALUES.map((status) => ({
    status,
    label: PROJECT_STATUS_LABEL[status],
    count: projects.filter((p) => p.status === status).length,
  }));

  const healthyCount = trees.filter((t) => t.latest?.health === "healthy").length;
  const stressedCount = trees.filter((t) => t.latest?.health === "stressed").length;
  const criticalCount = trees.filter((t) => t.latest?.health === "critical").length;
  const uncheckedCount = trees.length - healthyCount - stressedCount - criticalCount;

  const healthSlices: HealthSlice[] = [
    { key: "healthy", label: "Healthy", count: healthyCount, color: "#14704f", href: "/dashboard/trees?health=healthy" },
    { key: "stressed", label: "Stressed", count: stressedCount, color: "#f2b630", href: "/dashboard/trees?health=stressed" },
    { key: "critical", label: "Critical", count: criticalCount, color: "#b91c1c", href: "/dashboard/trees?health=critical" },
    { key: "none", label: "No checks", count: uncheckedCount, color: "#cbd5e1", href: "/dashboard/trees" },
  ].filter((s) => s.count > 0);

  const [activeSlice, setActiveSlice] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const totalTrees = trees.length || 1;
  const focusedSlice = healthSlices.find((s) => s.key === activeSlice) ?? null;

  // Donut geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <section aria-label="Analytics overview" className="mt-8 grid gap-4 lg:grid-cols-2">
      {/* Projects by category interactive bar chart */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Projects by category</h2>
          <span className="text-xs font-medium text-stone-600">Click a bar to filter</span>
        </div>

        <ul className="mt-4 space-y-2.5">
          {categoryCounts.map((item) => {
            const pct = Math.round((item.count / maxCategory) * 100);
            const isHovered = activeCategory === item.category;
            return (
              <li key={item.category}>
                <Link
                  href={`/dashboard/projects?category=${item.category}`}
                  onMouseEnter={() => setActiveCategory(item.category)}
                  onMouseLeave={() => setActiveCategory(null)}
                  onFocus={() => setActiveCategory(item.category)}
                  onBlur={() => setActiveCategory(null)}
                  className="group block rounded-xl p-1.5 transition-colors hover:bg-mint-50"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink-900 group-hover:text-forest-800">{item.label}</span>
                    <span className="font-semibold text-stone-600">{item.count}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-mint-50">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${item.count > 0 ? Math.max(pct, 6) : 0}%`,
                        backgroundColor: item.color,
                        opacity: activeCategory && !isHovered ? 0.55 : 1,
                      }}
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-stone-200 pt-3">
          {statusCounts.map((s) => (
            <Link
              key={s.status}
              href={`/dashboard/projects?status=${s.status}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-mint-50 px-3 text-xs font-semibold text-ink-900 hover:bg-mint-100"
            >
              <span>{s.label}</span>
              <span className="text-stone-600">{s.count}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Tree health interactive SVG donut chart */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Tree health</h2>
          <span className="text-xs font-medium text-stone-600">Hover or click to inspect</span>
        </div>

        <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex size-36 shrink-0 items-center justify-center">
            <svg viewBox="0 0 140 140" className="size-full -rotate-90" role="img" aria-label="Tree health distribution">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f8f4" strokeWidth="18" />
              {healthSlices.map((slice) => {
                const dash = (slice.count / totalTrees) * circumference;
                const dashOffset = -offsetAcc;
                offsetAcc += dash;
                const isFocused = activeSlice === slice.key;
                return (
                  <circle
                    key={slice.key}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={isFocused ? 21 : 18}
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={dashOffset}
                    className="cursor-pointer transition-all duration-200"
                    style={{ opacity: activeSlice && !isFocused ? 0.45 : 1 }}
                    onMouseEnter={() => setActiveSlice(slice.key)}
                    onMouseLeave={() => setActiveSlice(null)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold text-ink-900">
                {focusedSlice ? focusedSlice.count : trees.length}
              </span>
              <span className="text-xs font-medium text-stone-600">
                {focusedSlice
                  ? `${focusedSlice.label} (${Math.round((focusedSlice.count / totalTrees) * 100)}%)`
                  : "total trees"}
              </span>
            </div>
          </div>

          <ul className="w-full space-y-1.5">
            {healthSlices.map((slice) => {
              const pct = Math.round((slice.count / totalTrees) * 100);
              return (
                <li key={slice.key}>
                  <Link
                    href={slice.href}
                    onMouseEnter={() => setActiveSlice(slice.key)}
                    onMouseLeave={() => setActiveSlice(null)}
                    onFocus={() => setActiveSlice(slice.key)}
                    onBlur={() => setActiveSlice(null)}
                    className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm transition-colors hover:bg-mint-50"
                  >
                    <span className="flex items-center gap-2 font-medium text-ink-900">
                      <span
                        aria-hidden="true"
                        className="size-3 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      {slice.label}
                    </span>
                    <span className="font-semibold text-stone-600">
                      {slice.count} <span className="font-normal">({pct}%)</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
