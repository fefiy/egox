"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import type { GroupBase } from "react-select";
import CreatableSelect from "react-select/creatable";
import { formatOption, selectClassNames, type SelectOption } from "@/components/ui/SearchSelect";

const noopSubscribe = () => () => {};

type Props = {
  /** Trees, species and places to pick from, grouped. Values are the search terms. */
  groups: GroupBase<SelectOption>[];
  /** Terms currently in the URL (?q=…&q=…). */
  selected: string[];
  /** The other filters, kept when the search changes. */
  health: string | null;
  project: string | null;
};

/**
 * Multi search over the tagged trees: pick several trees, species or places (or type any code or
 * word) and the cards below show every tree that matches any of them. The terms live in the URL,
 * so a filtered list can be shared; each card still opens that tree's page.
 */
export function TreeSearch({ groups, selected, health, project }: Props) {
  const router = useRouter();
  const enhanced = useSyncExternalStore(noopSubscribe, () => true, () => false);
  // Local copy, so a second pick made before the first navigation lands isn't lost; resyncs when the URL changes.
  const [terms, setTerms] = useState(selected);
  const [synced, setSynced] = useState(selected);
  const key = (list: string[]) => JSON.stringify(list);
  if (key(synced) !== key(selected)) {
    setSynced(selected);
    setTerms(selected);
  }

  const all = groups.flatMap((g) => g.options);
  const value = terms.map((term) => all.find((o) => o.value === term) ?? { value: term, label: term });

  function apply(next: string[]) {
    setTerms(next);
    const params = new URLSearchParams();
    for (const term of next) params.append("q", term);
    if (health) params.set("health", health);
    if (project) params.set("project", project);
    const query = params.toString();
    router.push(query ? `/trees?${query}` : "/trees", { scroll: false });
  }

  const base = selectClassNames<true>();

  if (!enhanced) {
    // Before JavaScript: a plain search box that submits one term.
    return (
      <form action="/trees" role="search" className="w-full">
        <input
          type="search"
          name="q"
          defaultValue={selected[0] ?? ""}
          aria-label="Search trees by code, species or place"
          placeholder="Search trees by code, species or place…"
          className="min-h-12 w-full rounded-xl border border-stone-600/40 bg-white px-4 text-base"
        />
      </form>
    );
  }

  return (
    <div role="search" className="relative w-full">
      <CreatableSelect<SelectOption, true>
        isMulti
        instanceId="tree-search"
        inputId="tree-search"
        aria-label="Search trees by code, species or place"
        unstyled
        className="w-full"
        classNames={{
          ...base,
          control: (state) => `${base.control?.(state)} min-h-12 pl-10`,
          multiValue: () => "items-center rounded-lg bg-mint-100 text-forest-800",
          multiValueLabel: () => "px-2 py-1 text-sm font-semibold",
          multiValueRemove: () => "rounded-r-lg px-1.5 self-stretch hover:bg-forest-600 hover:text-white",
          groupHeading: () => "px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-stone-600 uppercase",
        }}
        placeholder="Search trees by code, species or place… add as many as you like"
        options={groups}
        value={value}
        onChange={(options) => apply(options.map((o) => o.value))}
        formatOptionLabel={formatOption}
        filterOption={(option, input) =>
          `${option.label} ${option.data.hint ?? ""}`.toLowerCase().includes(input.trim().toLowerCase())
        }
        formatCreateLabel={(input) => `Search for “${input}”`}
        isValidNewOption={(input) => input.trim().length > 0}
        noOptionsMessage={() => "No tree matches"}
        closeMenuOnSelect={false}
        menuPortalTarget={typeof document !== "undefined" ? document.body : undefined}
        styles={{ menuPortal: (b) => ({ ...b, zIndex: 1100 }) }}
        components={{ DropdownIndicator: null }}
      />
      {/* Pinned to the first row, so it stays put when picked terms wrap onto more lines. */}
      <Search aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-stone-600" />
    </div>
  );
}
