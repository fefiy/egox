import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { MonitoringCheck, TreeHealth, TreeProfile, TreeSummary } from "@/lib/types";

/**
 * All tagged trees with their project and latest observed health, ordered by code.
 * Small dataset (a demo), so filtering by health happens in the page rather than in SQL.
 * Wrapped in cache() so the lookup form and the results share one query per request.
 */
export const listTrees = cache(async (): Promise<TreeSummary[]> => {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("trees")
    .select(
      `code, species_common, species_scientific, location_name, planted_on,
       project:projects!inner ( name ),
       latest:tree_latest_check ( checked_on, health )`,
    )
    .order("code");

  if (error) {
    throw new Error(`Could not load trees: ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const project = Array.isArray(row.project) ? row.project[0] : row.project;
    const latest = Array.isArray(row.latest) ? row.latest[0] : row.latest;
    return {
      code: row.code,
      species_common: row.species_common,
      species_scientific: row.species_scientific,
      location_name: row.location_name,
      planted_on: row.planted_on,
      project_name: project?.name ?? "",
      latest: latest ? { checked_on: latest.checked_on, health: latest.health as TreeHealth } : null,
    };
  });
});

/**
 * Loads a tree's public profile with its project and full monitoring history (newest first).
 * Uncached on purpose: a re-scanned tag must always show the latest check.
 * Returns null when no tree has this code; throws on database/network errors (handled by error.tsx).
 */
export async function getTreeProfile(code: string): Promise<TreeProfile | null> {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("trees")
    .select(
      `id, code, species_common, species_scientific, planted_on, location_name, lat, lng, contributor, status,
       project:projects!inner ( slug, name ),
       checks:tree_monitoring ( id, checked_on, height_cm, health, note, recorded_by )`,
    )
    .eq("code", code)
    .order("checked_on", { referencedTable: "tree_monitoring", ascending: false })
    // Same-day checks: the one entered last is the latest (matches the tree_latest_check view).
    .order("created_at", { referencedTable: "tree_monitoring", ascending: false })
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load tree ${code}: ${error.message}`);
  }
  if (!data) return null;

  // Supabase types a to-one join as an object or a single-item array depending on inference; normalise it.
  const project = Array.isArray(data.project) ? data.project[0] : data.project;

  return {
    ...data,
    project,
    checks: (data.checks ?? []) as MonitoringCheck[],
  } as TreeProfile;
}
