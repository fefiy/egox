import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import type { MonitoringCheck, TreeProfile } from "@/lib/types";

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
