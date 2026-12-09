"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { PROJECT_CATEGORY_VALUES, PROJECT_STATUS_VALUES } from "@/lib/constants";
import { DEMO_COOKIE, DEMO_COOKIE_VALUE } from "@/lib/demo-access";
import { LOCATIONS } from "@/lib/locations";
import {
  PROJECT_FIELDS,
  type ProjectField,
  type ProjectFormState,
  type ProjectFormValues,
} from "@/lib/project-form";
import { createAdminClient } from "@/lib/supabase/admin";

/*
 * Create and edit projects. Like every dashboard action these re-check demo access and validate
 * with zod. Create is idempotent: the project's id IS the form's request id, so a double submit or a
 * retry after a lost response hits the primary key instead of creating a second project.
 * Edit uses optimistic concurrency: it only saves if updated_at is still the value the form loaded.
 */


const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `Keep the ${label} under ${max} characters.`);

const optionalCount = (label: string) =>
  z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v.replace(/,/g, ""))))
    .pipe(
      z
        .number({ error: `${label} must be a whole number.` })
        .int(`${label} must be a whole number.`)
        .min(0, `${label} can't be negative.`)
        .max(10_000_000, `${label} must be 10,000,000 or less.`)
        .nullable(),
    );

const optionalCoord = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(
      z
        .number({ error: `${label} must be a valid number.` })
        .min(min, `${label} must be between ${min} and ${max}.`)
        .max(max, `${label} must be between ${min} and ${max}.`)
        .nullable(),
    );

const projectSchema = z.object({
  name: z.string().trim().min(3, "Enter a name of at least 3 characters.").max(120, "Keep the name under 120 characters."),
  summary: optionalText(200, "summary"),
  description: optionalText(2000, "description"),
  category: z.enum(PROJECT_CATEGORY_VALUES, { error: "Choose a category." }),
  status: z.enum(PROJECT_STATUS_VALUES, { error: "Choose a starting status." }),
  location_id: z.enum(LOCATIONS.map((l) => l.id) as [string, ...string[]], { error: "Choose a city or area." }),
  site: optionalText(80, "site name"),
  lat: optionalCoord(-90, 90, "Latitude"),
  lng: optionalCoord(-180, 180, "Longitude"),
  trees_target: optionalCount("Trees target"),
  trees_planted_reported: optionalCount("Trees planted"),
  start_date: z.union([z.literal(""), z.iso.date({ error: "Enter a valid start date." })]),
  organizer: optionalText(120, "organizer name"),
});

type ParsedProject = z.output<typeof projectSchema>;

function readValues(formData: FormData): ProjectFormValues {
  return Object.fromEntries(PROJECT_FIELDS.map((k) => [k, String(formData.get(k) ?? "")])) as ProjectFormValues;
}

function validate(values: ProjectFormValues):
  | { ok: true; data: ParsedProject }
  | { ok: false; state: ProjectFormState } {
  const parsed = projectSchema.safeParse(values);
  if (parsed.success) return { ok: true, data: parsed.data };
  const fieldErrors: Partial<Record<ProjectField, string>> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as ProjectField;
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { ok: false, state: { status: "error", message: "Check the highlighted fields.", fieldErrors, values } };
}

/** Columns shared by create and update; location fields come from the picked city. */
function toColumns(p: ParsedProject) {
  const place = LOCATIONS.find((l) => l.id === p.location_id)!;
  return {
    name: p.name,
    summary: p.summary || null,
    description: p.description || null,
    category: p.category,
    region: place.region,
    location_name: p.site ? `${place.city}, ${p.site}` : place.city,
    lat: p.lat ?? place.lat,
    lng: p.lng ?? place.lng,
    trees_target: p.trees_target,
    trees_planted_reported: p.trees_planted_reported,
    start_date: p.start_date || null,
    organizer: p.organizer || null,
  };
}

async function hasDemoAccess() {
  return (await cookies()).get(DEMO_COOKIE)?.value === DEMO_COOKIE_VALUE;
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/, "") || "project"
  );
}

function revalidateProject(slug: string) {
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/projects/${slug}`);
  revalidatePath("/projects");
  revalidatePath(`/projects/${slug}`);
  revalidatePath("/map");
  revalidatePath("/");
}

// ---------------------------------------------------------------------------

export async function createProject(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const values = readValues(formData);
  if (!(await hasDemoAccess())) {
    return { status: "error", message: "Your demo access has expired. Reload the page to enter again.", fieldErrors: {}, values };
  }
  const requestId = z.uuid().safeParse(formData.get("request_id"));
  if (!requestId.success) return { status: "error", message: "Reload the page and try again.", fieldErrors: {}, values };

  const checked = validate(values);
  if (!checked.ok) return checked.state;

  const db = createAdminClient();
  const id = requestId.data;

  // Already created by an earlier attempt of this same form? Then just finish that attempt.
  const { data: existing } = await db.from("projects").select("slug").eq("id", id).maybeSingle();
  let slug = existing?.slug as string | undefined;

  if (!slug) {
    const base = slugify(checked.data.name);
    const { data: taken } = await db.from("projects").select("slug").like("slug", `${base}%`);
    const used = new Set((taken ?? []).map((r) => r.slug as string));
    slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;

    const { error } = await db
      .from("projects")
      .insert({ id, slug, status: checked.data.status, ...toColumns(checked.data) });
    if (error) {
      if (error.code === "23505") {
        // Same request raced in a moment ago (id), or another project took the slug (slug).
        const { data: again } = await db.from("projects").select("slug").eq("id", id).maybeSingle();
        if (!again) {
          return { status: "error", message: "A project with a very similar name was just created. Save again.", fieldErrors: {}, values };
        }
        slug = again.slug as string;
      } else {
        return { status: "error", message: "The project couldn't be saved. Try again; it won't be created twice.", fieldErrors: {}, values };
      }
    }
  }

  // Creation entry in the public activity history (idempotent on request_id).
  await db.from("status_events").upsert(
    { entity_type: "project", entity_id: id, from_status: null, to_status: checked.data.status, note: "Project created", request_id: id },
    { onConflict: "request_id", ignoreDuplicates: true },
  );

  revalidateProject(slug);
  redirect(`/dashboard/projects/${slug}?saved=created`);
}

// ---------------------------------------------------------------------------

export async function updateProject(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const values = readValues(formData);
  if (!(await hasDemoAccess())) {
    return { status: "error", message: "Your demo access has expired. Reload the page to enter again.", fieldErrors: {}, values };
  }
  const meta = z
    .object({ id: z.uuid(), slug: z.string().min(1), expected_updated_at: z.string().min(1) })
    .safeParse(Object.fromEntries(["id", "slug", "expected_updated_at"].map((k) => [k, formData.get(k)])));
  if (!meta.success) return { status: "error", message: "Reload the page and try again.", fieldErrors: {}, values };

  // Status isn't edited here (it has its own confirmed dialog); keep the schema happy with a valid value.
  const checked = validate({ ...values, status: values.status || "planned" });
  if (!checked.ok) return checked.state;

  const { data, error } = await createAdminClient()
    .from("projects")
    .update(toColumns(checked.data))
    .eq("id", meta.data.id)
    .eq("updated_at", meta.data.expected_updated_at)
    .select("id");

  if (error) {
    return { status: "error", message: "The changes couldn't be saved. Try again.", fieldErrors: {}, values };
  }
  if (!data || data.length === 0) {
    return {
      status: "error",
      message:
        "Someone else saved changes to this project after you opened it, so nothing was overwritten. Your edits are still below: copy anything you need, then reload to see the latest version.",
      fieldErrors: {},
      values,
    };
  }

  revalidateProject(meta.data.slug);
  return { status: "success", message: "Project updated." };
}
