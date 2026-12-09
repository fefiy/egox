"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { PROJECT_STATUS_VALUES, TREE_STATUS_VALUES } from "@/lib/constants";
import {
  DEMO_COOKIE,
  DEMO_COOKIE_VALUE,
  DEMO_PASSCODE,
  safeDashboardPath,
} from "@/lib/demo-access";
import { createAdminClient } from "@/lib/supabase/admin";
import { TREE_HEALTH_VALUES } from "@/lib/types";

/*
 * Every action here is a public POST endpoint, so each one re-checks demo access and validates its
 * input with zod before touching the database. Writes go through the transactional, idempotent
 * Postgres functions (change_status, add_monitoring_check) using the server-only service role client.
 */

async function hasDemoAccess(): Promise<boolean> {
  return (await cookies()).get(DEMO_COOKIE)?.value === DEMO_COOKIE_VALUE;
}

// ---------------------------------------------------------------------------
// Demo access
// ---------------------------------------------------------------------------

export type DemoAccessState = { error: string | null };

export async function enterDemo(
  _prev: DemoAccessState,
  formData: FormData,
): Promise<DemoAccessState> {
  if (String(formData.get("passcode") ?? "").trim() !== DEMO_PASSCODE) {
    return { error: `That passcode isn't right. Use ${DEMO_PASSCODE}.` };
  }
  (await cookies()).set(DEMO_COOKIE, DEMO_COOKIE_VALUE, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect(safeDashboardPath(formData.get("next")));
}

export async function leaveDemo(): Promise<void> {
  (await cookies()).delete(DEMO_COOKIE);
  redirect("/");
}

// ---------------------------------------------------------------------------
// Monitoring checks (hero story: scan → add check → scan again)
// ---------------------------------------------------------------------------

const checkSchema = z.object({
  tree_id: z.uuid(),
  code: z.string().regex(/^EGX-TR-\d{4}$/),
  request_id: z.uuid(),
  checked_on: z.iso.date({ error: "Enter the date of the check." }),
  height_cm: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(
      z
        .number({ error: "Height must be a whole number of centimetres." })
        .int("Height must be a whole number of centimetres.")
        .min(1, "Height must be at least 1 cm.")
        .max(6000, "Height must be 6000 cm or less.")
        .nullable(),
    ),
  health: z.enum(TREE_HEALTH_VALUES, { error: "Choose the tree's health." }),
  note: z.string().trim().max(500, "Keep the note under 500 characters."),
  recorded_by: z.string().trim().max(80, "Keep the name under 80 characters."),
});

export type CheckFormValues = {
  checked_on: string;
  height_cm: string;
  health: string;
  note: string;
  recorded_by: string;
};

export type CheckFormState =
  | { status: "idle" }
  | {
      status: "error";
      message: string;
      fieldErrors: Partial<Record<keyof CheckFormValues, string>>;
      values: CheckFormValues;
    }
  | { status: "success"; message: string };

export async function addMonitoringCheck(
  _prev: CheckFormState,
  formData: FormData,
): Promise<CheckFormState> {
  const raw = Object.fromEntries(
    [
      "tree_id",
      "code",
      "request_id",
      "checked_on",
      "height_cm",
      "health",
      "note",
      "recorded_by",
    ].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const values: CheckFormValues = {
    checked_on: raw.checked_on,
    height_cm: raw.height_cm,
    health: raw.health,
    note: raw.note,
    recorded_by: raw.recorded_by,
  };

  if (!(await hasDemoAccess())) {
    return {
      status: "error",
      message: "Your demo access has expired. Reload the page to enter again.",
      fieldErrors: {},
      values,
    };
  }

  const parsed = checkSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof CheckFormValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof CheckFormValues;
      if (key in values && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors,
      values,
    };
  }

  const input = parsed.data;
  const { data, error } = await createAdminClient().rpc(
    "add_monitoring_check",
    {
      p_tree_id: input.tree_id,
      p_checked_on: input.checked_on,
      p_height_cm: input.height_cm,
      p_health: input.health,
      p_note: input.note,
      p_recorded_by: input.recorded_by,
      p_request_id: input.request_id,
    },
  );

  if (error) {
    return {
      status: "error",
      message:
        "The check couldn't be saved. Try again; it won't be added twice.",
      fieldErrors: {},
      values,
    };
  }

  const result = data as { result: string; field?: string; message?: string };
  if (result.result === "invalid") {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: {
        [result.field ?? "checked_on"]:
          result.message ?? "This value isn't valid.",
      },
      values,
    };
  }
  if (result.result === "not_found") {
    return {
      status: "error",
      message:
        "This tree no longer exists. It may have been removed by a demo reset.",
      fieldErrors: {},
      values,
    };
  }

  revalidateTree(input.code);
  return {
    status: "success",
    message: "Check added. It now shows on the public tree page.",
  };
}

// ---------------------------------------------------------------------------
// Status changes (always confirmed in a dialog, recorded in status_events)
// ---------------------------------------------------------------------------

const statusSchema = z.discriminatedUnion("entity", [
  z.object({
    entity: z.literal("project"),
    id: z.uuid(),
    slug: z.string().min(1),
    expectedFrom: z.enum(PROJECT_STATUS_VALUES),
    to: z.enum(PROJECT_STATUS_VALUES),
    note: z.string().trim().max(500),
    requestId: z.uuid(),
  }),
  z.object({
    entity: z.literal("tree"),
    id: z.uuid(),
    slug: z.string().regex(/^EGX-TR-\d{4}$/),
    expectedFrom: z.enum(TREE_STATUS_VALUES),
    to: z.enum(TREE_STATUS_VALUES),
    note: z.string().trim().max(500),
    requestId: z.uuid(),
  }),
]);

export type StatusChangeInput = z.input<typeof statusSchema>;

export type StatusChangeResult =
  | { result: "applied" | "already_applied" | "unchanged" }
  | { result: "conflict"; current: string }
  | { result: "error"; message: string };

export async function changeStatus(
  input: StatusChangeInput,
): Promise<StatusChangeResult> {
  if (!(await hasDemoAccess())) {
    return {
      result: "error",
      message: "Your demo access has expired. Reload the page to enter again.",
    };
  }
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success)
    return { result: "error", message: "That status change isn't valid." };

  const v = parsed.data;
  const { data, error } = await createAdminClient().rpc("change_status", {
    p_entity: v.entity,
    p_id: v.id,
    p_expected_from: v.expectedFrom,
    p_to: v.to,
    p_note: v.note,
    p_request_id: v.requestId,
  });
  if (error)
    return {
      result: "error",
      message:
        "The change couldn't be saved. Retry; it won't be recorded twice.",
    };

  const result = data as { result: string; current?: string };
  if (result.result === "not_found")
    return { result: "error", message: "This record no longer exists." };
  if (result.result === "conflict")
    return { result: "conflict", current: result.current ?? "" };

  if (v.entity === "tree") revalidateTree(v.slug);
  else {
    revalidatePath("/dashboard");
    revalidatePath(`/projects/${v.slug}`);
    revalidatePath("/projects");
    revalidatePath("/map");
  }
  return {
    result: result.result as "applied" | "already_applied" | "unchanged",
  };
}

function revalidateTree(code: string) {
  revalidatePath(`/trees/${code}`);
  revalidatePath("/trees");
  revalidatePath(`/dashboard/trees/${code}`);
  revalidatePath("/dashboard");
}
