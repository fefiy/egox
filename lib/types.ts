export type ProjectCategory = "reforestation" | "agroforestry" | "water" | "energy" | "waste";
export type ProjectStatus = "planned" | "active" | "paused" | "completed";
export type TreeStatus = "seedling" | "growing" | "established" | "replaced" | "lost";
export type TreeHealth = "healthy" | "stressed" | "critical" | "replaced";

export type MonitoringCheck = {
  id: string;
  checked_on: string; // YYYY-MM-DD
  height_cm: number | null;
  health: TreeHealth;
  note: string | null;
  recorded_by: string | null;
};

export type TreeProfile = {
  id: string;
  code: string;
  species_common: string;
  species_scientific: string | null;
  planted_on: string; // YYYY-MM-DD
  location_name: string;
  lat: number;
  lng: number;
  contributor: string;
  status: TreeStatus;
  project: { slug: string; name: string };
  /** Newest first. */
  checks: MonitoringCheck[];
};
