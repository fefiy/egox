"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DEMO_COOKIE, DEMO_COOKIE_VALUE } from "@/lib/demo-access";
import { createAdminClient } from "@/lib/supabase/admin";
import { TREE_FIELDS, ethiopiaToday, type TreeField, type TreeFormState, type TreeFormValues } from "@/lib/tree-form";
import { TREE_STATUS_VALUES } from "@/lib/constants";

/*
 * Tag a new tree in a project. Like the other dashboard actions it re-checks demo access and
 * validates with zod. The tree's id IS the form's request id, so a double submit can't tag the same
 * tree twice. Codes (EGX-TR-0013, …) are handed out here: next free number, retried if two people
 * save at the same moment and collide on the unique code.
 */


const coord = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `Pick the spot on the map or enter the ${label.toLowerCase()}.`)
    .transform(Number)
    .pipe(
      z
        .number({ error: `${label} must be a number.` })
        .min(min, `${label} must be inside Ethiopia (${min} to ${max}).`)
        .max(max, `${label} must be inside Ethiopia (${min} to ${max}).`),
    );

const treeSchema = z.object({
  species_common: z.string().trim().min(2, "Choose or type the species.").max(60, "Keep the species name under 60 characters."),
  species_scientific: z.string().trim().max(80, "Keep the scientific name under 80 characters."),
  planted_on: z.iso
    .date({ error: "Enter the planting date." })
    .refine((d) => d <= ethiopiaToday(), "The planting date can't be in the future."),
  plot: z.string().trim().max(60, "Keep the plot name under 60 characters."),
  lat: coord(3, 15, "Latitude"),
  lng: coord(33, 48, "Longitude"),
  contributor: z.string().trim().min(2, "Enter who planted the tree.").max(80, "Keep the name under 80 characters."),
  status: z.enum(TREE_STATUS_VALUES, { error: "Choose the tree's stage." }),
});

function readValues(formData: FormData): TreeFormValues {
  return Object.fromEntries(TREE_FIELDS.map((k) => [k, String(formData.get(k) ?? "")])) as TreeFormValues;
}

function nextCode(lastCode: string | undefined): string {
  const n = lastCode ? Number(lastCode.slice(-4)) + 1 : 1;
  return `EGX-TR-${String(n).padStart(4, "0")}`;
}

export async function createTree(_prev: TreeFormState, formData: FormData): Promise<TreeFormState> {
  const values = readValues(formData);
  const fail = (message: string): TreeFormState => ({ status: "error", message, fieldErrors: {}, values });

  if ((await cookies()).get(DEMO_COOKIE)?.value !== DEMO_COOKIE_VALUE) {
    return fail("Your demo access has expired. Reload the page to enter again.");
  }
  const meta = z
    .object({ request_id: z.uuid(), project_id: z.uuid() })
    .safeParse({ request_id: formData.get("request_id"), project_id: formData.get("project_id") });
  if (!meta.success) return fail("Reload the page and try again.");

  const parsed = treeSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<TreeField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as TreeField;
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { status: "error", message: "Check the highlighted fields.", fieldErrors, values };
  }
  const t = parsed.data;
  const id = meta.data.request_id;
  const db = createAdminClient();

  const { data: project } = await db
    .from("projects")
    .select("id, slug, location_name")
    .eq("id", meta.data.project_id)
    .maybeSingle();
  if (!project) return fail("This project no longer exists. Go back to the dashboard.");

  // Already saved by an earlier attempt of this same form? Then just finish that attempt.
  const { data: existing } = await db.from("trees").select("code").eq("id", id).maybeSingle();
  let code = existing?.code as string | undefined;

  for (let attempt = 0; !code && attempt < 5; attempt++) {
    const { data: last } = await db.from("trees").select("code").order("code", { ascending: false }).limit(1).maybeSingle();
    const candidate = nextCode(last?.code as string | undefined);
    const { error } = await db.from("trees").insert({
      id,
      code: candidate,
      project_id: project.id,
      species_common: t.species_common,
      species_scientific: t.species_scientific || null,
      planted_on: t.planted_on,
      location_name: t.plot ? `${project.location_name} · ${t.plot}` : project.location_name,
      lat: t.lat,
      lng: t.lng,
      contributor: t.contributor,
      status: t.status,
    });
    if (!error) {
      code = candidate;
    } else if (error.code === "23505") {
      // Either this same request raced in (id), or someone else just took the code: check, then retry.
      const { data: again } = await db.from("trees").select("code").eq("id", id).maybeSingle();
      if (again) code = again.code as string;
    } else {
      return fail("The tree couldn't be saved. Try again; it won't be tagged twice.");
    }
  }
  if (!code) return fail("Several trees were tagged at the same moment. Save again.");

  // Tagging shows in the tree's public history (idempotent on request_id).
  await db.from("status_events").upsert(
    { entity_type: "tree", entity_id: id, from_status: null, to_status: t.status, note: "Tree tagged", request_id: id },
    { onConflict: "request_id", ignoreDuplicates: true },
  );

  for (const path of ["/dashboard", `/dashboard/projects/${project.slug}`, `/projects/${project.slug}`, "/trees", `/trees/${code}`, "/"]) {
    revalidatePath(path);
  }
  redirect(`/dashboard/trees/${code}?saved=created`);
}
