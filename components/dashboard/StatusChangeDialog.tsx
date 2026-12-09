"use client";

import { ArrowRight, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { changeStatus } from "@/app/dashboard/actions";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";

type Option = { value: string; label: string };

type Props = {
  entity: "project" | "tree";
  id: string;
  /** Project slug or tree code, used to refresh the matching public page. */
  slug: string;
  name: string;
  current: string;
  options: Option[];
};

type Phase =
  | { kind: "editing" }
  | { kind: "saving" }
  | { kind: "failed"; message: string }
  | { kind: "conflict"; current: string };

/**
 * Status changes are never saved straight from a dropdown: this dialog shows "From → To", takes an
 * optional note and saves only on Confirm. A request id is created when the dialog opens and reused
 * on Retry, so a lost response can't record the change twice.
 */
export function StatusChangeDialog({ entity, id, slug, name, current, options }: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [to, setTo] = useState(current);
  const [note, setNote] = useState("");
  const [requestId, setRequestId] = useState("");
  const [phase, setPhase] = useState<Phase>({ kind: "editing" });
  const [announcement, setAnnouncement] = useState("");
  const titleId = useId();
  const selectId = useId();
  const noteId = useId();

  const label = (value: string) => options.find((o) => o.value === value)?.label ?? value;
  const firstOther = options.find((o) => o.value !== current)?.value ?? current;

  function open() {
    setTo(firstOther);
    setNote("");
    setRequestId(crypto.randomUUID());
    setPhase({ kind: "editing" });
    setAnnouncement("");
    dialogRef.current?.showModal();
  }

  // After a failure, editing the request makes it a new request (a retry must send identical data).
  function edit(update: () => void) {
    update();
    if (phase.kind === "failed") {
      setRequestId(crypto.randomUUID());
      setPhase({ kind: "editing" });
    }
  }

  async function confirm() {
    setPhase({ kind: "saving" });
    try {
      const res = await changeStatus({ entity, id, slug, expectedFrom: current, to, note, requestId } as Parameters<
        typeof changeStatus
      >[0]);
      if (res.result === "conflict") {
        setPhase({ kind: "conflict", current: res.current });
      } else if (res.result === "error") {
        setPhase({ kind: "failed", message: res.message });
      } else {
        dialogRef.current?.close();
        setPhase({ kind: "editing" });
        setAnnouncement(`${name} is now ${label(to)}.`);
      }
    } catch {
      setPhase({ kind: "failed", message: "The connection dropped before we heard back. Retry; it won't be recorded twice." });
    }
  }

  const saving = phase.kind === "saving";

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Change status of ${name}`}
        className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-forest-600 underline-offset-4 hover:underline"
      >
        Change
      </button>
      <span role="status" className="sr-only">
        {announcement}
      </span>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onCancel={(event) => saving && event.preventDefault()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-0 text-ink-900 shadow-xl backdrop:bg-ink-900/50"
      >
        <form
          method="dialog"
          className="space-y-4 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            void confirm();
          }}
        >
          <h2 id={titleId} className="text-xl font-bold">
            Change {entity} status
          </h2>
          <p className="font-semibold break-words">{name}</p>

          <div>
            <label htmlFor={selectId} className="block text-sm font-semibold">
              New status
            </label>
            <select
              id={selectId}
              value={to}
              disabled={saving}
              onChange={(event) => edit(() => setTo(event.target.value))}
              className="mt-1 min-h-11 w-full rounded-xl border border-stone-600/40 bg-white px-3"
            >
              {options.map((o) => (
                <option key={o.value} value={o.value} disabled={o.value === current}>
                  {o.label}
                  {o.value === current ? " (current)" : ""}
                </option>
              ))}
            </select>
          </div>

          <p className="flex flex-wrap items-center gap-2 rounded-xl bg-mint-50 p-3 font-semibold">
            {label(current)} <ArrowRight aria-label="to" className="size-4" /> {label(to)}
          </p>
          <p className="text-sm text-stone-600">This change is recorded in the public activity history.</p>

          <div>
            <label htmlFor={noteId} className="block text-sm font-semibold">
              Note <span className="font-normal text-stone-600">(optional)</span>
            </label>
            <textarea
              id={noteId}
              value={note}
              disabled={saving}
              maxLength={500}
              rows={2}
              onChange={(event) => edit(() => setNote(event.target.value))}
              placeholder="e.g. Seedlings delivered"
              className="mt-1 w-full rounded-xl border border-stone-600/40 bg-white px-3 py-2"
            />
          </div>

          {phase.kind === "failed" && (
            <p role="alert" className="text-sm font-medium text-danger-700">
              {phase.message}
            </p>
          )}
          {phase.kind === "conflict" && (
            <p role="alert" className="text-sm font-medium text-danger-700">
              This status was changed to <strong>{label(phase.current)}</strong> by someone else. Reload to see the
              latest.
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => dialogRef.current?.close()}
              className={`${buttonBase} ${buttonStyles.secondary}`}
            >
              Cancel
            </button>
            {phase.kind === "conflict" ? (
              <button
                type="button"
                onClick={() => {
                  dialogRef.current?.close();
                  router.refresh();
                }}
                className={`${buttonBase} ${buttonStyles.primary}`}
              >
                <RefreshCw aria-hidden="true" className="size-4" /> Reload
              </button>
            ) : (
              <button type="submit" disabled={saving || to === current} className={`${buttonBase} ${buttonStyles.primary}`}>
                {saving ? "Saving…" : phase.kind === "failed" ? "Retry" : "Confirm change"}
              </button>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
