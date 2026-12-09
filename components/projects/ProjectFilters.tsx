"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useId, useSyncExternalStore, type ChangeEvent } from "react";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";

const noopSubscribe = () => () => {};

type Option = { value: string; label: string };
type Filter = { name: "category" | "status" | "region"; label: string; allLabel: string; options: Option[]; value: string };

/**
 * Filters live in the URL (?category=water&status=active), so results are shareable and Back restores
 * them. Real <select>s: native pickers on phones, full keyboard support. Changing one navigates right
 * away; without JavaScript the form still works through its Apply button.
 */
export function ProjectFilters({ filters }: { filters: Filter[] }) {
  const router = useRouter();
  const id = useId();
  // false during server render and hydration, true once JavaScript runs: hides the no-JS Apply button.
  const enhanced = useSyncExternalStore(noopSubscribe, () => true, () => false);

  function onChange(event: ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget.form!)) {
      if (typeof value === "string" && value) params.set(key, value);
    }
    const query = params.toString();
    router.push(query ? `/projects?${query}` : "/projects", { scroll: false });
  }

  return (
    <Form action="/projects" className="flex flex-wrap items-end gap-3">
      {filters.map((f) => (
        <div key={f.name} className="min-w-40 flex-1 sm:flex-none">
          <label htmlFor={`${id}-${f.name}`} className="block text-sm font-semibold">
            {f.label}
          </label>
          <select
            id={`${id}-${f.name}`}
            name={f.name}
            defaultValue={f.value}
            key={f.value}
            onChange={onChange}
            className="mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3"
          >
            <option value="">{f.allLabel}</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      {!enhanced && (
        <button type="submit" className={`${buttonBase} ${buttonStyles.secondary}`}>
          Apply
        </button>
      )}
    </Form>
  );
}
