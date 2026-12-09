import { ArrowUpRight, MapPin, QrCode, Sprout } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { TreeSummary } from "@/lib/types";
import { HealthBadge } from "./HealthBadge";

/**
 * One tagged tree in a list. The whole card is a single link to the tree's profile.
 * Pass showProject={false} on a project's own page, where repeating its name on every card is noise.
 */
export function TreeCard({
  tree,
  showProject = true,
}: {
  tree: TreeSummary;
  showProject?: boolean;
}) {
  return (
    <Link
      href={`/trees/${tree.code}`}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 transition-all hover:border-forest-600 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1 rounded-md bg-mint-50 px-2 py-0.5 font-mono text-xs font-semibold text-forest-800">
            {tree.code}
          </p>
          <h3 className="mt-2 text-xl font-bold break-words">
            {tree.species_common}
          </h3>
          {tree.species_scientific && (
            <p className="text-sm text-stone-600 italic">
              {tree.species_scientific}
            </p>
          )}
        </div>
        {tree.latest && <HealthBadge health={tree.latest.health} />}
      </div>
      <p className="text-sm text-stone-600">
        {tree.latest
          ? `Last checked ${formatDate(tree.latest.checked_on)}`
          : "No checks recorded yet"}
      </p>
      <ul className="mt-auto space-y-1 text-sm">
        {showProject && (
          <li className="flex gap-2">
            <Sprout
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-forest-600"
            />
            <span className="break-words">{tree.project_name}</span>
          </li>
        )}
        <li className="flex gap-2">
          <MapPin
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-forest-600"
          />
          <span className="break-words">{tree.location_name}</span>
        </li>
      </ul>
      <div className="flex items-center justify-between border-t border-stone-200/70 pt-3 text-xs font-semibold text-forest-600">
        <span className="inline-flex items-center gap-1.5 text-stone-600">
          <QrCode aria-hidden="true" className="size-3.5" /> QR profile
        </span>
        <span className="inline-flex items-center gap-1 group-hover:underline">
          View tree{" "}
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
