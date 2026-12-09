"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useActionState, useId, useState, useSyncExternalStore, type ReactNode } from "react";
import CreatableSelect from "react-select/creatable";
import { FormSelect } from "@/components/ui/FormSelect";
import { formatOption, selectClassNames, type SelectOption } from "@/components/ui/SearchSelect";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TREE_STATUS_LABEL, TREE_STATUS_VALUES } from "@/lib/constants";
import { ethiopiaToday, type TreeField, type TreeFormState, type TreeFormValues } from "@/lib/tree-form";
import { TREE_SPECIES } from "@/lib/tree-species";

const inputClass =
  "mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3 text-base aria-invalid:border-danger-700";

const noopSubscribe = () => () => {};

const LocationPickerMap = dynamic(() => import("@/components/dashboard/LocationPickerMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 w-full items-center justify-center rounded-xl border border-stone-200 bg-mint-50 text-sm text-stone-600">
      Loading map…
    </div>
  ),
});

/** Species suggestions: local name, with scientific name and typical use underneath. */
const SPECIES_OPTIONS: SelectOption[] = TREE_SPECIES.map((s) => ({
  value: s.common,
  label: s.common,
  hint: `${s.scientific} · ${s.use}`,
}));

type Props = {
  action: (prev: TreeFormState, formData: FormData) => Promise<TreeFormState>;
  requestId: string;
  projectId: string;
  projectSlug: string;
  projectPlace: string;
  initial: TreeFormValues;
};

/**
 * Tag a new tree in a project. Species is a searchable list of common Ethiopian trees (or type any
 * other); picking one fills in its scientific name. The spot starts at the project's location and
 * can be moved by clicking the map. The tree code is assigned on save.
 */
export function AddTreeForm({ action, requestId, projectId, projectSlug, projectPlace, initial }: Props) {
  const [state, formAction] = useActionState<TreeFormState, FormData>(action, { status: "idle" });
  const formId = useId();
  const enhanced = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const values = state.status === "error" ? state.values : initial;
  const errors = state.status === "error" ? state.fieldErrors : {};

  // Controlled fields that other fields update (species → scientific name, map → coordinates).
  const [species, setSpecies] = useState(values.species_common);
  const [scientific, setScientific] = useState(values.species_scientific);
  const [latStr, setLatStr] = useState(values.lat);
  const [lngStr, setLngStr] = useState(values.lng);
  const [syncedState, setSyncedState] = useState(state);
  if (syncedState !== state) {
    setSyncedState(state);
    setSpecies(values.species_common);
    setScientific(values.species_scientific);
    setLatStr(values.lat);
    setLngStr(values.lng);
  }

  const idFor = (name: TreeField) => `${formId}-${name}`;
  const a11y = (name: TreeField) => ({
    id: idFor(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${idFor(name)}-error` : undefined,
  });
  const field = (name: TreeField, label: ReactNode, control: ReactNode, hint?: string, wide = false) => (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={idFor(name)} className="block font-semibold">
        {label}
      </label>
      {hint && <p className="text-sm text-stone-600">{hint}</p>}
      {control}
      {errors[name] && (
        <p id={`${idFor(name)}-error`} className="mt-1 text-sm font-medium text-danger-700">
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

  function pickSpecies(name: string) {
    setSpecies(name);
    const known = TREE_SPECIES.find((s) => s.common.toLowerCase() === name.trim().toLowerCase());
    if (known) setScientific(known.scientific);
  }

  const lat = Number(latStr);
  const lng = Number(lngStr);
  const speciesValue = species ? (SPECIES_OPTIONS.find((o) => o.value === species) ?? { value: species, label: species }) : null;

  return (
    <form action={formAction} noValidate className="space-y-8">
      <input type="hidden" name="request_id" value={requestId} />
      <input type="hidden" name="project_id" value={projectId} />

      {state.status === "error" && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-danger-700">
          {state.message}
        </p>
      )}

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-lg font-bold">The tree</legend>
        {field(
          "species_common",
          "Species",
          enhanced ? (
            <>
              <CreatableSelect<SelectOption>
                inputId={idFor("species_common")}
                instanceId={idFor("species_common")}
                unstyled
                className="mt-1"
                classNames={selectClassNames()}
                placeholder="Search, e.g. Wanza or Cordia…"
                options={SPECIES_OPTIONS}
                value={speciesValue}
                onChange={(option) => pickSpecies(option?.value ?? "")}
                formatOptionLabel={formatOption}
                filterOption={(option, input) =>
                  `${option.label} ${option.data.hint ?? ""}`.toLowerCase().includes(input.trim().toLowerCase())
                }
                formatCreateLabel={(input) => `Use “${input}”`}
                isClearable
                aria-invalid={errors.species_common ? true : undefined}
                aria-describedby={errors.species_common ? `${idFor("species_common")}-error` : undefined}
                menuPortalTarget={typeof document !== "undefined" ? document.body : undefined}
                styles={{ menuPortal: (base) => ({ ...base, zIndex: 1100 }) }}
              />
              <input type="hidden" name="species_common" value={species} />
            </>
          ) : (
            <input
              type="text"
              list={`${formId}-species`}
              value={species}
              onChange={(e) => pickSpecies(e.target.value)}
              className={inputClass}
              {...a11y("species_common")}
            />
          ),
          "Local name. Pick a common Ethiopian tree or type another.",
        )}
        {field(
          "species_scientific",
          optional("Scientific name"),
          <input
            type="text"
            maxLength={80}
            value={scientific}
            onChange={(e) => setScientific(e.target.value)}
            className={`${inputClass} italic`}
            {...a11y("species_scientific")}
          />,
          "Filled in for species on the list.",
        )}
        {field(
          "planted_on",
          "Planted on",
          <input type="date" max={ethiopiaToday()} defaultValue={values.planted_on} className={inputClass} {...a11y("planted_on")} />,
        )}
        {field(
          "status",
          "Stage",
          <FormSelect
            defaultValue={values.status}
            isSearchable={false}
            options={TREE_STATUS_VALUES.map((s) => ({ value: s, label: TREE_STATUS_LABEL[s] }))}
            {...a11y("status")}
          />,
        )}
        {field(
          "contributor",
          "Planted by",
          <input type="text" maxLength={80} defaultValue={values.contributor} className={inputClass} {...a11y("contributor")} />,
          "Person or group shown on the tree's page (use fictional names in the demo).",
          true,
        )}
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 text-lg font-bold">Where it grows</legend>
        <p className="-mt-1 text-sm text-stone-600 sm:col-span-2">
          Starts at the project&apos;s location ({projectPlace}). Click the map to mark the tree&apos;s exact spot.
        </p>
        {field(
          "plot",
          optional("Plot or spot"),
          <input
            type="text"
            maxLength={60}
            placeholder="e.g. plot D, school yard"
            defaultValue={values.plot}
            className={inputClass}
            {...a11y("plot")}
          />,
          `Shown as “${projectPlace} · plot D”.`,
          true,
        )}
        {field(
          "lat",
          "Latitude",
          <input
            type="text"
            inputMode="decimal"
            value={latStr}
            onChange={(e) => setLatStr(e.target.value)}
            className={inputClass}
            {...a11y("lat")}
          />,
        )}
        {field(
          "lng",
          "Longitude",
          <input
            type="text"
            inputMode="decimal"
            value={lngStr}
            onChange={(e) => setLngStr(e.target.value)}
            className={inputClass}
            {...a11y("lng")}
          />,
        )}
        <div className="sm:col-span-2">
          <LocationPickerMap
            lat={Number.isFinite(lat) && latStr.trim() ? lat : null}
            lng={Number.isFinite(lng) && lngStr.trim() ? lng : null}
            onPick={(pickedLat, pickedLng) => {
              setLatStr(pickedLat.toFixed(5));
              setLngStr(pickedLng.toFixed(5));
            }}
          />
        </div>
      </fieldset>

      <datalist id={`${formId}-species`}>
        {TREE_SPECIES.map((s) => (
          <option key={s.common} value={s.common} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingLabel="Tagging tree…">Tag tree and create QR code</SubmitButton>
        <Link
          href={`/dashboard/projects/${projectSlug}`}
          className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-stone-600 hover:text-ink-900"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
