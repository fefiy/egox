import type { ProjectCategory, ProjectStatus, TreeStatus } from "./types";

export const PROJECT_CATEGORY_VALUES: ProjectCategory[] = ["reforestation", "agroforestry", "water", "energy", "waste"];
export const PROJECT_STATUS_VALUES: ProjectStatus[] = ["planned", "active", "paused", "completed"];
export const TREE_STATUS_VALUES: TreeStatus[] = ["seedling", "growing", "established", "replaced", "lost"];

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  planned: "Planned",
  active: "Active",
  paused: "Paused",
  completed: "Completed",
};

export const TREE_STATUS_LABEL: Record<TreeStatus, string> = {
  seedling: "Seedling",
  growing: "Growing",
  established: "Established",
  replaced: "Replaced",
  lost: "Lost",
};

export const CATEGORY_LABEL: Record<ProjectCategory, string> = {
  reforestation: "Reforestation",
  agroforestry: "Agroforestry",
  water: "Water & watershed",
  energy: "Clean energy",
  waste: "Waste & circularity",
};
