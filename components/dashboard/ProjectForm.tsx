"use client";

import { CircleCheck, MapPin } from "lucide-react";
import Link from "next/link";
import { useActionState, useId, useState, type ReactNode } from "react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import {
  CATEGORY_LABEL,
  PROJECT_CATEGORY_VALUES,
  PROJECT_STATUS_LABEL,
  PROJECT_STATUS_VALUES,
} from "@/lib/constants";
import { LOCATIONS } from "@/lib/locations";
import type {
  ProjectField,
  ProjectFormState,
  ProjectFormValues,
} from "@/lib/project-form";

type Props =
  | {
      mode: "create";
      action: (
        prev: ProjectFormState,
        formData: FormData,
      ) => Promise<ProjectFormState>;
      initial: ProjectFormValues;
      requestId: string;
    }
  | {
      mode: "edit";
      action: (
        prev: ProjectFormState,
        formData: FormData,
      ) => Promise<ProjectFormState>;
      initial: ProjectFormValues;
      id: string;
      slug: string;
      updatedAt: string;
    };

const inputClass =
  "mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3 text-base aria-invalid:border-danger-700";

/**
 * Create / edit form for a project. Validation errors come back with the submitted values, so
 * nothing typed is lost; the location is picked from known places, so nobody types coordinates.
 */
export function ProjectForm(props: Props) {
  const [state, formAction] = useActionState<ProjectFormState, FormData>(
    props.action,
    { status: "idle" },
  );
  const formId = useId();
  const values = state.status === "error" ? state.values : props.initial;
  const errors = state.status === "error" ? state.fieldErrors : {};

  // The select itself is uncontrolled (React resets forms to their defaults after an action); this only
  // mirrors its value for the region/coordinates hint, and re-syncs whenever a new result arrives.
  const [locationId, setLocationId] = useState(values.location_id);
  const [syncedState, setSyncedState] = useState(state);
  // Bumped on every result: the fields remount with fresh defaults, because React doesn't re-apply a
  // <select>'s defaultValue after mount and would otherwise show a stale option after a form reset.
  const [version, setVersion] = useState(0);
  if (syncedState !== state) {
    setSyncedState(state);
    setLocationId(values.location_id);
    setVersion((v) => v + 1);
  }
  const place = LOCATIONS.find((l) => l.id === locationId);

  const idFor = (name: ProjectField) => `${formId}-${name}`;
  const a11y = (name: ProjectField) => ({
    id: idFor(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${idFor(name)}-error` : undefined,
  });

  const field = (
    name: ProjectField,
    label: ReactNode,
    control: ReactNode,
    hint?: string,
    wide = false,
  ) => (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={idFor(name)} className="block font-semibold">
        {label}
      </label>
      {hint && <p className="text-sm text-stone-600">{hint}</p>}
      {control}
      {errors[name] && (
        <p
          id={`${idFor(name)}-error`}
          className="mt-1 text-sm font-medium text-danger-700"
        >
          {errors[name]}
        </p>
      )}
    </div>
  );
  const optional = (text: string) => (
    <>
      {text} <span className="font-normal text-stone-600">(optional)</span>
    </>
  );

  return (
    <form action={formAction} noValidate className="space-y-8">
      {props.mode === "create" ? (
        <input type="hidden" name="request_id" value={props.requestId} />
      ) : (
        <>
          <input type="hidden" name="id" value={props.id} />
          <input type="hidden" name="slug" value={props.slug} />
          <input
            type="hidden"
            name="expected_updated_at"
            value={props.updatedAt}
          />
        </>
      )}

      {state.status === "success" && (
        <p
          role="status"
          className="flex flex-wrap items-center gap-2 rounded-xl bg-mint-100 p-3 font-medium text-forest-800"
        >
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" />{" "}
          {state.message}
          {props.mode === "edit" && (
            <Link
              href={`/projects/${props.slug}`}
              className="font-semibold underline"
            >
              View public page →
            </Link>
          )}
        </p>
      )}
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 font-medium text-danger-700"
        >
          {state.message}
        </p>
      )}

      <div
        key={`${version}-${props.mode === "edit" ? props.updatedAt : ""}`}
        className="space-y-8"
      >
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-lg font-bold">About the project</legend>
          {field(
            "name",
            "Name",
            <input
              type="text"
              maxLength={120}
              defaultValue={values.name}
              className={inputClass}
              {...a11y("name")}
            />,
            undefined,
            true,
          )}
          {field(
            "summary",
            optional("Summary"),
            <input
              type="text"
              maxLength={200}
              defaultValue={values.summary}
              className={inputClass}
              {...a11y("summary")}
            />,
            "One sentence shown on project cards.",
            true,
          )}
          {field(
            "description",
            optional("Description"),
            <textarea
              rows={4}
              maxLength={2000}
              defaultValue={values.description}
              className={`${inputClass} py-2`}
              {...a11y("description")}
            />,
            undefined,
            true,
          )}
          {field(
            "category",
            "Category",
            <select
              defaultValue={values.category}
              className={inputClass}
              {...a11y("category")}
            >
              <option value="" disabled>
                Choose a category
              </option>
              {PROJECT_CATEGORY_VALUES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>,
          )}
          {props.mode === "create" &&
            field(
              "status",
              "Starting status",
              <select
                defaultValue={values.status}
                className={inputClass}
                {...a11y("status")}
              >
                {PROJECT_STATUS_VALUES.map((s) => (
                  <option key={s} value={s}>
                    {PROJECT_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>,
            )}
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-lg font-bold">Location</legend>
          {field(
            "location_id",
            "City or area",
            <select
              defaultValue={values.location_id}
              onChange={(event) => setLocationId(event.target.value)}
              className={inputClass}
              {...a11y("location_id")}
            >
              <option value="" disabled>
                Choose a city or area
              </option>
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.city} ({l.region})
                </option>
              ))}
            </select>,
          )}
          {field(
            "site",
            optional("Site"),
            <input
              type="text"
              maxLength={80}
              defaultValue={values.site}
              placeholder="e.g. Lake Tana hillsides"
              className={inputClass}
              {...a11y("site")}
            />,
          )}
          <p
            aria-live="polite"
            className="flex items-start gap-2 rounded-xl bg-mint-50 p-3 text-sm text-stone-600 sm:col-span-2"
          >
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-forest-600"
            />
            {place
              ? `Region ${place.region}. Will be placed on the map at ${place.lat.toFixed(2)}, ${place.lng.toFixed(2)}.`
              : "Pick a city or area and the region and map position fill in automatically."}
          </p>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-lg font-bold">Progress</legend>
          {field(
            "trees_target",
            optional("Trees target"),
            <input
              type="text"
              inputMode="numeric"
              defaultValue={values.trees_target}
              className={inputClass}
              {...a11y("trees_target")}
            />,
            "Leave empty for projects that don't plant trees.",
          )}
          {field(
            "trees_planted_reported",
            optional("Trees planted so far"),
            <input
              type="text"
              inputMode="numeric"
              defaultValue={values.trees_planted_reported}
              className={inputClass}
              {...a11y("trees_planted_reported")}
            />,
            "As reported by the organizer.",
          )}
          {field(
            "start_date",
            optional("Start date"),
            <input
              type="date"
              defaultValue={values.start_date}
              className={inputClass}
              {...a11y("start_date")}
            />,
          )}
          {field(
            "organizer",
            optional("Organizer"),
            <input
              type="text"
              maxLength={120}
              defaultValue={values.organizer}
              placeholder="e.g. Tana Green Futures Collective"
              className={inputClass}
              {...a11y("organizer")}
            />,
          )}
        </fieldset>
      </div>

      <div className="flex flex-wrap gap-3">
        <SubmitButton>
          {props.mode === "create" ? "Create project" : "Save changes"}
        </SubmitButton>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-stone-600 hover:text-ink-900"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
