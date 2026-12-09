import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { ProjectCategory, ProjectStatus } from "@/lib/types";

export type ProjectSummary = {
  slug: string;
  name: string;
  summary: string | null;
  category: ProjectCategory;
  status: ProjectStatus;
  region: string;
  location_name: string;
  trees_target: number | null;
  trees_planted_reported: number | null;
};

export type LandingData = {
  projectCount: number;
  taggedTreeCount: number;
  regionCount: number;
  treesPlantedReported: number;
  featured: ProjectSummary[];
};

const FEATURED_ORDER: Record<ProjectStatus, number> = { active: 0, completed: 1, planned: 2, paused: 3 };

/**
 * Live numbers and featured projects for the landing page (all straight from the database).
 * Wrapped in cache() so the numbers band and featured cards share one query per request.
 */
export const getLandingData = cache(async (): Promise<LandingData> => {
  const db = createPublicClient();
  const [projects, trees] = await Promise.all([
    db
      .from("projects")
      .select("slug, name, summary, category, status, region, location_name, trees_target, trees_planted_reported"),
    db.from("trees").select("id", { count: "exact", head: true }),
  ]);
  if (projects.error) throw new Error(`Couldn't load projects: ${projects.error.message}`);
  if (trees.error) throw new Error(`Couldn't count trees: ${trees.error.message}`);

  const all = projects.data as ProjectSummary[];
  // Featured: active work first, then the projects with the most reported planting, one per category.
  const ranked = [...all].sort(
    (a, b) =>
      FEATURED_ORDER[a.status] - FEATURED_ORDER[b.status] ||
      (b.trees_planted_reported ?? 0) - (a.trees_planted_reported ?? 0),
  );
  const featured: ProjectSummary[] = [];
  for (const p of ranked) {
    if (featured.length < 3 && !featured.some((f) => f.category === p.category)) featured.push(p);
  }

  return {
    projectCount: all.length,
    taggedTreeCount: trees.count ?? 0,
    regionCount: new Set(all.map((p) => p.region)).size,
    treesPlantedReported: all.reduce((sum, p) => sum + (p.trees_planted_reported ?? 0), 0),
    featured,
  };
});
