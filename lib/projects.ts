import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { ProjectSummary } from "@/lib/home";
import type { ProjectStatus, TreeHealth, TreeSummary } from "@/lib/types";

export type ActivityEvent = {
  id: number;
  from_status: string | null;
  to_status: string;
  note: string | null;
  created_at: string;
};

export type ProjectDetail = ProjectSummary & {
  id: string;
  description: string | null;
  start_date: string | null;
  organizer: string | null;
  lat: number;
  lng: number;
  trees: TreeSummary[];
  /** Oldest first. */
  events: ActivityEvent[];
};

const SUMMARY_COLUMNS = "slug, name, summary, category, status, region, location_name, trees_target, trees_planted_reported";

function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function listProjects(): Promise<ProjectSummary[]> {
  const { data, error } = await createPublicClient().from("projects").select(SUMMARY_COLUMNS).order("name");
  if (error) throw new Error(`Couldn't load projects: ${error.message}`);
  return data as ProjectSummary[];
}

/** Cached per request, so the page and its metadata share one set of queries. */
export const getProjectDetail = cache(async (slug: string): Promise<ProjectDetail | null> => {
  const db = createPublicClient();
  const { data: project, error } = await db
    .from("projects")
    .select(`id, ${SUMMARY_COLUMNS}, description, start_date, organizer, lat, lng`)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Couldn't load project: ${error.message}`);
  if (!project) return null;

  const [trees, events] = await Promise.all([
    db
      .from("trees")
      .select("code, species_common, species_scientific, location_name, planted_on, latest:tree_latest_check(checked_on, health)")
      .eq("project_id", project.id)
      .order("code"),
    db
      .from("status_events")
      .select("id, from_status, to_status, note, created_at")
      .eq("entity_type", "project")
      .eq("entity_id", project.id)
      .order("created_at")
      .order("id"),
  ]);
  if (trees.error) throw new Error(`Couldn't load trees: ${trees.error.message}`);
  if (events.error) throw new Error(`Couldn't load history: ${events.error.message}`);

  return {
    ...(project as unknown as Omit<ProjectDetail, "trees" | "events">),
    status: project.status as ProjectStatus,
    trees: trees.data.map((t) => ({
      code: t.code,
      species_common: t.species_common,
      species_scientific: t.species_scientific,
      location_name: t.location_name,
      planted_on: t.planted_on,
      project_name: project.name,
      latest: one(t.latest as { checked_on: string; health: TreeHealth } | { checked_on: string; health: TreeHealth }[] | null),
    })),
    events: events.data as ActivityEvent[],
  };
});

export type MapProject = ProjectSummary & { lat: number; lng: number };

export async function listMapProjects(): Promise<MapProject[]> {
  const { data, error } = await createPublicClient()
    .from("projects")
    .select(`${SUMMARY_COLUMNS}, lat, lng`)
    .order("name");
  if (error) throw new Error(`Couldn't load projects: ${error.message}`);
  return data as MapProject[];
}
