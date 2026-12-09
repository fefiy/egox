/** Fields of the dashboard "tag a tree" form, shared by the form (client) and its Server Action. */
export const TREE_FIELDS = [
  "species_common",
  "species_scientific",
  "planted_on",
  "plot",
  "lat",
  "lng",
  "contributor",
  "status",
] as const;

export type TreeField = (typeof TREE_FIELDS)[number];
export type TreeFormValues = Record<TreeField, string>;

export type TreeFormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: Partial<Record<TreeField, string>>; values: TreeFormValues };

/** Today's date in Ethiopia (UTC+3), as YYYY-MM-DD: the default and latest allowed planting date. */
export function ethiopiaToday(): string {
  return new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
