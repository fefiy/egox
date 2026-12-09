"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";
import { normalizeTreeCode } from "@/lib/tree-code";

type TreeCodeFormProps = {
  /** Pre-fills the field, e.g. with a code that wasn't found so the user can correct it. */
  defaultValue?: string;
};

/** Lets people without a camera (or with a damaged tag) open a tree by typing its code. */
export function TreeCodeForm({ defaultValue = "" }: TreeCodeFormProps) {
  const router = useRouter();
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = normalizeTreeCode(value);
    if (!code) {
      setError("Enter a code like EGX-TR-0001, or just the number (for example 1).");
      return;
    }
    setError(null);
    router.push(`/trees/${code}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-md text-left">
      <label htmlFor={inputId} className="block font-semibold text-ink-900">
        Enter a tree code
      </label>
      <p id={hintId} className="mt-1 text-sm text-stone-600">
        Printed under the QR code on the tag, e.g. EGX-TR-0001.
      </p>
      <div className="mt-2 flex gap-2">
        <input
          id={inputId}
          name="code"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          className="min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3 text-base aria-invalid:border-danger-700"
        />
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
