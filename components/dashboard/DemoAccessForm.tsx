"use client";

import { useActionState, useId } from "react";
import { enterDemo, type DemoAccessState } from "@/app/dashboard/actions";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { DEMO_PASSCODE } from "@/lib/demo-access";

/** One-click demo access: the passcode is pre-filled, so reviewers only press the button. */
export function DemoAccessForm({ next }: { next: string }) {
  const [state, formAction] = useActionState<DemoAccessState, FormData>(enterDemo, { error: null });
  const inputId = useId();
  const errorId = useId();

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor={inputId} className="block font-semibold">
          Passcode
        </label>
        <input
          id={inputId}
          name="passcode"
          defaultValue={DEMO_PASSCODE}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? errorId : undefined}
          className="mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3 text-base aria-invalid:border-danger-700"
        />
        {state.error && (
          <p id={errorId} role="alert" className="mt-2 text-sm font-medium text-danger-700">
            {state.error}
          </p>
        )}
      </div>
      <SubmitButton pendingLabel="Opening…" className="w-full">
        Enter demo dashboard
      </SubmitButton>
    </form>
  );
}
