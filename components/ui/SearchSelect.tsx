"use client";

import type { ClassNamesConfig, GroupBase } from "react-select";

export type SelectOption = { value: string; label: string; hint?: string };

/**
 * Shared react-select look (unstyled + Tailwind), so every searchable picker in E-GOX matches the
 * design system: pill-rounded field, sage hover, forest focus ring, 44px minimum height.
 */
export function selectClassNames<IsMulti extends boolean = false>(): ClassNamesConfig<
  SelectOption,
  IsMulti,
  GroupBase<SelectOption>
> {
  return {
    control: ({ isFocused }) =>
      `min-h-11 rounded-xl border bg-white px-3 transition-colors ${
        isFocused ? "border-forest-600 outline-2 outline-offset-2 outline-forest-600" : "border-stone-600/40 hover:border-forest-600"
      }`,
    valueContainer: () => "gap-1 py-1",
    placeholder: () => "text-stone-600",
    input: () => "text-ink-900",
    singleValue: () => "text-ink-900",
    indicatorsContainer: () => "gap-1 text-stone-600",
    clearIndicator: () => "rounded-md p-1 hover:bg-mint-100 hover:text-forest-800",
    dropdownIndicator: () => "rounded-md p-1 hover:bg-mint-100 hover:text-forest-800",
    indicatorSeparator: () => "my-2 w-px bg-stone-200",
    menu: () => "z-50 mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-white p-1 shadow-[0_16px_40px_-16px_rgba(23,77,54,0.35)]",
    menuList: () => "max-h-72",
    option: ({ isFocused, isSelected, isDisabled }) =>
      `flex min-h-11 flex-col justify-center rounded-xl px-3 py-2 ${
        isDisabled
          ? "cursor-not-allowed text-stone-600 opacity-50"
          : isSelected
            ? "cursor-pointer bg-forest-800 font-semibold text-white"
            : isFocused
              ? "cursor-pointer bg-mint-100 text-forest-800"
              : "cursor-pointer text-ink-900"
      }`,
    noOptionsMessage: () => "px-3 py-3 text-sm text-stone-600",
  };
}

/**
 * Option label with an optional second line (e.g. species under a tree code). The hint shows only in
 * the open menu; the chosen value in the field shows just its label, so it never gets cut off.
 */
export function formatOption(option: SelectOption, meta?: { context: "menu" | "value" }) {
  if (meta?.context === "value") return option.label;
  return (
    <span className="block">
      <span className="block">{option.label}</span>
      {option.hint && <span className="block text-sm opacity-75">{option.hint}</span>}
    </span>
  );
}
