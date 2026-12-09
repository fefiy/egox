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
