import "server-only";
import { createPublicClient } from "@/lib/supabase/server";
import type { ProjectCategory, ProjectStatus, TreeHealth, TreeStatus } from "@/lib/types";

export type DashboardProject = {
  id: string;
  slug: string;
  name: string;
  category: ProjectCategory;
  region: string;
  status: ProjectStatus;
  updated_at: string;
};

export type DashboardTree = {
  id: string;
  code: string;
  species_common: string;
  status: TreeStatus;
  project_name: string;
  latest: { checked_on: string; health: TreeHealth } | null;
};

/** Supabase returns to-one joins as an object or a one-item array depending on the relation. */
function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function listDashboardProjects(): Promise<DashboardProject[]> {
  const { data, error } = await createPublicClient()
    .from("projects")
    .select("id, slug, name, category, region, status, updated_at")
    .order("name");
  if (error) throw new Error(`Couldn't load projects: ${error.message}`);
  return data as DashboardProject[];
}

export async function listDashboardTrees(): Promise<DashboardTree[]> {
  const { data, error } = await createPublicClient()
    .from("trees")
    .select("id, code, species_common, status, project:projects!inner(name), latest:tree_latest_check(checked_on, health)")
    .order("code");
  if (error) throw new Error(`Couldn't load trees: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    code: row.code,
    species_common: row.species_common,
    status: row.status as TreeStatus,
    project_name: one(row.project as { name: string } | { name: string }[])?.name ?? "",
    latest: one(row.latest as DashboardTree["latest"] | NonNullable<DashboardTree["latest"]>[]),
  }));
}

export type EditableProject = {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  description: string | null;
  category: ProjectCategory;
  status: ProjectStatus;
  location_name: string;
  lat: number;
  lng: number;
  trees_target: number | null;
  trees_planted_reported: number | null;
  start_date: string | null;
  organizer: string | null;
  updated_at: string;
};

export async function getEditableProject(slug: string): Promise<EditableProject | null> {
  const { data, error } = await createPublicClient()
    .from("projects")
    .select(
      "id, slug, name, summary, description, category, status, location_name, lat, lng, trees_target, trees_planted_reported, start_date, organizer, updated_at",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Couldn't load project: ${error.message}`);
  return data as EditableProject | null;
}

export type ProjectTreeRow = { code: string; species_common: string; status: TreeStatus; planted_on: string };

/** A project's tagged trees, for its dashboard page. */
export async function listProjectTrees(projectId: string): Promise<ProjectTreeRow[]> {
  const { data, error } = await createPublicClient()
    .from("trees")
    .select("code, species_common, status, planted_on")
    .eq("project_id", projectId)
    .order("code");
  if (error) throw new Error(`Couldn't load the project's trees: ${error.message}`);
  return (data ?? []) as ProjectTreeRow[];
}
