import { LOCATIONS } from "./locations";

/** Fields of the dashboard project form, shared by the form (client) and its Server Actions. */
export const PROJECT_FIELDS = [
  "name",
  "summary",
  "description",
  "category",
  "status",
  "location_id",
  "site",
  "lat",
  "lng",
  "trees_target",
  "trees_planted_reported",
  "start_date",
  "organizer",
] as const;

export type ProjectField = (typeof PROJECT_FIELDS)[number];
export type ProjectFormValues = Record<ProjectField, string>;

export type ProjectFormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: Partial<Record<ProjectField, string>>; values: ProjectFormValues }
  | { status: "success"; message: string };

export const EMPTY_PROJECT_VALUES: ProjectFormValues = {
  name: "",
  summary: "",
  description: "",
  category: "",
  status: "planned",
  location_id: "",
  site: "",
  lat: "",
  lng: "",
  trees_target: "",
  trees_planted_reported: "",
  start_date: "",
  organizer: "",
};

/**
 * Splits a stored location ("Bahir Dar, Lake Tana hillsides") back into the picker's city and site.
 * Falls back to the nearest known city when the name doesn't start with one.
 */
export function splitLocation(locationName: string, lat: number, lng: number): { location_id: string; site: string } {
  const byName = LOCATIONS.find(
    (l) => locationName === l.city || locationName.startsWith(`${l.city}, `),
  );
  if (byName) return { location_id: byName.id, site: locationName.slice(byName.city.length).replace(/^,\s*/, "") };
  const nearest = [...LOCATIONS].sort(
    (a, b) => (a.lat - lat) ** 2 + (a.lng - lng) ** 2 - ((b.lat - lat) ** 2 + (b.lng - lng) ** 2),
  )[0];
  return { location_id: nearest.id, site: locationName };
}
