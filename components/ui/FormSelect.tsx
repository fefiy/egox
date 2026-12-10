"use client";

import { useState, useSyncExternalStore } from "react";
import Select, { components, type ClearIndicatorProps } from "react-select";
import { formatOption, selectClassNames, type SelectOption } from "@/components/ui/SearchSelect";

export type FormSelectOption = SelectOption & { isDisabled?: boolean };

const noopSubscribe = () => () => {};

/**
 * react-select hides its clear (×) control from assistive tech (aria-hidden) and only handles the mouse.
 * This exposes it as a labelled button that also works with Enter and Space.
 */
function AccessibleClearIndicator(props: ClearIndicatorProps<FormSelectOption, false>) {
  return (
    <components.ClearIndicator
      {...props}
      innerProps={{
        ...props.innerProps,
        "aria-hidden": undefined,
        role: "button",
        tabIndex: 0,
        "aria-label": "Clear selection",
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            props.clearValue();
          }
        },
      }}
    />
  );
}

type Props = {
  id: string;
  name?: string;
  options: FormSelectOption[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  isClearable?: boolean;
  isSearchable?: boolean;
  isDisabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  onChange?: (value: string) => void;
};

/**
 * Hydration-safe react-select wrapper for forms and filters, matching E-GOX's design tokens.
 * Submits its value via `name` in FormData and supports both controlled and uncontrolled usage.
 */
export function FormSelect({
  id,
  name,
  options,
  value,
  defaultValue = "",
  placeholder = "Select…",
  isClearable = false,
  isSearchable = true,
  isDisabled = false,
  className = "mt-1",
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  onChange,
}: Props) {
  const enhanced = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value !== undefined ? value : internalValue;
  const selectedOption = options.find((o) => o.value === currentValue) ?? null;

  function handleChange(option: FormSelectOption | null) {
    const next = option?.value ?? "";
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  }

  if (!enhanced) {
    return (
      <select
        id={id}
        name={name}
        value={value !== undefined ? value : undefined}
        defaultValue={value === undefined ? defaultValue : undefined}
        disabled={isDisabled}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className="mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3 text-base"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.isDisabled}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <Select<FormSelectOption>
      inputId={id}
      instanceId={id}
      name={name}
      unstyled
      isClearable={isClearable}
      isSearchable={isSearchable}
      isDisabled={isDisabled}
      isOptionDisabled={(o) => Boolean(o.isDisabled)}
      className={className}
      classNames={selectClassNames()}
      placeholder={placeholder}
      options={options}
      value={selectedOption}
      onChange={handleChange}
      formatOptionLabel={formatOption}
      components={{ ClearIndicator: AccessibleClearIndicator }}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      menuPortalTarget={typeof document !== "undefined" ? document.body : undefined}
      styles={{ menuPortal: (base) => ({ ...base, zIndex: 1100 }) }}
    />
  );
}
