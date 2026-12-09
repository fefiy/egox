"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useId, useSyncExternalStore } from "react";
import Select from "react-select";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";
import { formatOption, selectClassNames, type SelectOption } from "@/components/ui/SearchSelect";

const noopSubscribe = () => () => {};

type FilterName = "category" | "status" | "region";
type Filter = { name: FilterName; label: string; allLabel: string; options: SelectOption[]; value: string };

/**
 * Filters live in the URL (?category=water&status=active), so results are shareable and Back restores
 * them. Once JavaScript runs, each filter is a searchable react-select (type to narrow, clear with ×);
 * before that, and without JavaScript, plain <select>s and an Apply button still work.
 */
export function ProjectFilters({ filters }: { filters: Filter[] }) {
  const router = useRouter();
  const id = useId();
  // false during server render and hydration, true once JavaScript runs.
  const enhanced = useSyncExternalStore(noopSubscribe, () => true, () => false);

  function apply(name: FilterName, value: string) {
    const params = new URLSearchParams();
    for (const f of filters) {
      const v = f.name === name ? value : f.value;
      if (v) params.set(f.name, v);
    }
    const query = params.toString();
    router.push(query ? `/projects?${query}` : "/projects", { scroll: false });
  }

  return (
    <Form action="/projects" className="flex flex-wrap items-end gap-3">
      {filters.map((f) => {
        const inputId = `${id}-${f.name}`;
        return (
          <div key={f.name} className="min-w-48 flex-1 sm:max-w-64">
            <label htmlFor={inputId} className="block text-sm font-semibold">
              {f.label}
            </label>
            {enhanced ? (
              <Select<SelectOption>
                inputId={inputId}
                instanceId={inputId}
                name={f.name}
                unstyled
                isClearable
                className="mt-1"
                classNames={selectClassNames()}
                placeholder={f.allLabel}
                options={f.options}
                value={f.options.find((o) => o.value === f.value) ?? null}
                onChange={(option) => apply(f.name, option?.value ?? "")}
                formatOptionLabel={formatOption}
                noOptionsMessage={({ inputValue }) => `No ${f.label.toLowerCase()} matches “${inputValue}”`}
              />
            ) : (
              <select
                id={inputId}
                name={f.name}
                defaultValue={f.value}
                className="mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3"
              >
                <option value="">{f.allLabel}</option>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        );
      })}
      {!enhanced && (
        <button type="submit" className={`${buttonBase} ${buttonStyles.secondary}`}>
          Apply
        </button>
      )}
    </Form>
  );
}
