"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { addMonitoringCheck, type CheckFormState, type CheckFormValues } from "@/app/dashboard/actions";
import { FormSelect } from "@/components/ui/FormSelect";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { healthLabel } from "@/components/trees/HealthBadge";
import { TREE_HEALTH_VALUES } from "@/lib/types";

type Props = {
  treeId: string;
  code: string;
  /** Created on the server for this form; a new one arrives after each successful save. */
  requestId: string;
  plantedOn: string;
  today: string;
  defaultHealth: string;
};

const inputClass =
  "mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3 text-base aria-invalid:border-danger-700";

/**
 * Adds a monitoring check. On a validation error the typed values come back from the action, so
 * nothing is lost; the same request id is reused on a retry, so a double submit adds one check.
 */
export function AddCheckForm({ treeId, code, requestId, plantedOn, today, defaultHealth }: Props) {
  const [state, formAction] = useActionState<CheckFormState, FormData>(addMonitoringCheck, { status: "idle" });
  const formId = useId();
  // Bumped on every result so the fields remount with fresh defaults (React doesn't re-apply a
  // <select>'s defaultValue after mount, so the health select would show a stale option).
  const [syncedState, setSyncedState] = useState(state);
  const [version, setVersion] = useState(0);
  if (syncedState !== state) {
    setSyncedState(state);
    setVersion((v) => v + 1);
  }

  const values: CheckFormValues =
    state.status === "error"
      ? state.values
      : { checked_on: today, height_cm: "", health: defaultHealth, note: "", recorded_by: "" };
  const errors = state.status === "error" ? state.fieldErrors : {};

  const fieldProps = (name: keyof CheckFormValues) => ({
    id: `${formId}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${formId}-${name}-error` : undefined,
  });

  const fieldError = (name: keyof CheckFormValues) =>
    errors[name] ? (
      <p id={`${formId}-${name}-error`} className="mt-1 text-sm font-medium text-danger-700">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="tree_id" value={treeId} />
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="request_id" value={requestId} />

      {state.status === "success" && (
        <p role="status" className="flex flex-wrap items-center gap-2 rounded-xl bg-mint-100 p-3 font-medium text-forest-800">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
          {state.message}
          <Link href={`/trees/${code}`} className="font-semibold underline">
            View public page →
          </Link>
        </p>
      )}
      {state.status === "error" && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-danger-700">
          {state.message}
        </p>
      )}

      {/* Keyed by request id: after a successful save the fields reset for the next check. */}
      <div key={`${requestId}-${version}`} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-checked_on`} className="block font-semibold">
            Date checked
          </label>
          <input type="date" min={plantedOn} max={today} defaultValue={values.checked_on} className={inputClass} {...fieldProps("checked_on")} />
          {fieldError("checked_on")}
        </div>
        <div>
          <label htmlFor={`${formId}-height_cm`} className="block font-semibold">
            Height in cm <span className="font-normal text-stone-600">(optional)</span>
          </label>
          <input type="number" inputMode="numeric" min={1} max={6000} step={1} defaultValue={values.height_cm} className={inputClass} {...fieldProps("height_cm")} />
          {fieldError("height_cm")}
        </div>
        <div>
          <label htmlFor={`${formId}-health`} className="block font-semibold">
            Health
          </label>
          <FormSelect
            defaultValue={values.health}
            isSearchable={false}
            options={TREE_HEALTH_VALUES.map((h) => ({ value: h, label: healthLabel(h) }))}
            {...fieldProps("health")}
          />
          {fieldError("health")}
        </div>
        <div>
          <label htmlFor={`${formId}-recorded_by`} className="block font-semibold">
            Recorded by <span className="font-normal text-stone-600">(optional)</span>
          </label>
          <input type="text" maxLength={80} defaultValue={values.recorded_by} placeholder="e.g. Field officer Dawit M." className={inputClass} {...fieldProps("recorded_by")} />
          {fieldError("recorded_by")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${formId}-note`} className="block font-semibold">
            Observation <span className="font-normal text-stone-600">(optional, shown publicly)</span>
          </label>
          <textarea
            rows={3}
            maxLength={500}
            defaultValue={values.note}
            placeholder="e.g. New leaves after the rains."
            className={`${inputClass} py-2`}
            {...fieldProps("note")}
          />
          {fieldError("note")}
        </div>
      </div>

      <SubmitButton>Add check</SubmitButton>
    </form>
  );
}
