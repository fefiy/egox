"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import CreatableSelect from "react-select/creatable";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";
import { formatOption, selectClassNames, type SelectOption } from "@/components/ui/SearchSelect";
import { normalizeTreeCode } from "@/lib/tree-code";

const noopSubscribe = () => () => {};
const CODE_ERROR = "Enter a code like EGX-TR-0001, or just the number (for example 1).";

type TreeCodeFormProps = {
  /** Pre-fills the field, e.g. with a code that wasn't found so the user can correct it. */
  defaultValue?: string;
  /** Tagged trees to search by code, species or place. Without them, only typed codes work. */
  trees?: SelectOption[];
};

/**
 * Lets people without a camera (or with a damaged tag) open a tree. Once JavaScript runs it is a
 * react-select search over the tagged trees that also accepts any typed code ("1", "egx tr 1");
 * before that it is a plain text field.
 */
export function TreeCodeForm({ defaultValue = "", trees = [] }: TreeCodeFormProps) {
  const router = useRouter();
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();
  const enhanced = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);

  function open(input: string) {
    const code = normalizeTreeCode(input);
    if (!code) {
      setError(CODE_ERROR);
      return;
    }
    setError(null);
    router.push(`/trees/${code}`);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    open(value);
  }

  const describedBy = error ? `${hintId} ${errorId}` : hintId;

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-md text-left">
      <label htmlFor={inputId} className="block font-semibold text-ink-900">
        Find a tree
      </label>
      <p id={hintId} className="mt-1 text-sm text-stone-600">
        Search by species or place, or type the code under the QR tag, e.g. EGX-TR-0001.
      </p>
      <div className="mt-2 flex gap-2">
        {enhanced ? (
          <CreatableSelect<SelectOption>
            inputId={inputId}
            instanceId={inputId}
            unstyled
            className="w-full"
            classNames={selectClassNames()}
            placeholder="Code, species or place…"
            options={trees}
            inputValue={value}
            onInputChange={(input, meta) => {
              if (meta.action === "input-change") setValue(input);
            }}
            value={null}
            onChange={(option) => option && open(option.value)}
            formatOptionLabel={formatOption}
            filterOption={(option, input) =>
              `${option.label} ${option.data.hint ?? ""}`.toLowerCase().includes(input.trim().toLowerCase())
            }
            formatCreateLabel={(input) => `Open tree “${input}”`}
            isValidNewOption={(input) => input.trim().length > 0}
            createOptionPosition="first"
            noOptionsMessage={() => (trees.length ? "No tree matches" : "Type a tree code")}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
          />
        ) : (
          <input
            id={inputId}
            name="code"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className="min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3 text-base aria-invalid:border-danger-700"
          />
        )}
        <button type="submit" className={`${buttonBase} ${buttonStyles.primary} shrink-0`}>
          <Search aria-hidden="true" className="size-4" /> Open
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm font-medium text-danger-700">
          {error}
        </p>
      )}
    </form>
  );
}
