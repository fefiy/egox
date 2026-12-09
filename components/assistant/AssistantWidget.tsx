"use client";

import { FileText, LoaderCircle, MessageCircle, RotateCcw, SendHorizontal, Sprout, X } from "lucide-react";
import Link from "next/link";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { askQuestion } from "@/app/assistant/actions";
import type { AskResult } from "@/lib/assistant";

type Turn = { id: number; question: string; result: AskResult | null };
type AskFn = (question: string, retryId?: number) => Promise<void>;

type Props = { starters: string[]; maxLength: number };

const NETWORK_ERROR: AskResult = {
  kind: "error",
  message: "Couldn't reach the assistant. Check your connection and try again.",
};

/** Any link to this hash opens the chat instead of navigating (nav item, home page card). */
const ASSISTANT_HASH = "#assistant";

/**
 * Chat bubble in the bottom-right corner of every page. It lives in the root layout, so the
 * conversation survives navigation. Full screen on phones, a floating panel from sm up.
 * Not modal: the page behind stays usable, so there is no focus trap; Esc closes it.
 */
export function AssistantWidget({ starters, maxLength }: Props) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(1);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastTurnRef = useRef<HTMLLIElement>(null);

  const pending = turns.some((t) => t.result === null);
  const last = turns.at(-1);

  // Open from any <a href="#assistant">, and from a page loaded with that hash (/assistant redirects here).
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.(`a[href="${ASSISTANT_HASH}"]`);
      if (!link) return;
      event.preventDefault();
      setOpen(true);
    }
    document.addEventListener("click", onClick, true);
    if (window.location.hash === ASSISTANT_HASH) {
      history.replaceState(history.state, "", window.location.pathname + window.location.search);
      queueMicrotask(() => setOpen(true));
    }
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    lastTurnRef.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length, last?.result, open]);

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  async function ask(question: string, retryId?: number) {
    const q = question.trim();
    if (pending || q.length < 2) return;

    const id = retryId ?? nextId.current++;
    setTurns((current) =>
      retryId === undefined
        ? [...current, { id, question: q, result: null }]
        : current.map((t) => (t.id === id ? { ...t, result: null } : t)),
    );
    if (retryId === undefined) setDraft("");

    let result: AskResult;
    try {
      result = await askQuestion(q);
    } catch {
      result = NETWORK_ERROR;
    }
    setTurns((current) => current.map((t) => (t.id === id ? { ...t, result } : t)));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft);
  }

  return (
    <div data-print-hide>
      {open && (
        <section
          id="assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="assistant-title"
          className="fixed inset-0 z-[1100] flex flex-col bg-white sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(36rem,calc(100dvh-8rem))] sm:w-96 sm:overflow-hidden sm:rounded-2xl sm:border sm:border-stone-200 sm:shadow-2xl"
        >
          <header className="flex items-center gap-3 bg-forest-800 px-4 py-3 text-white">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15">
              <Sprout className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="assistant-title" className="font-bold text-white">
                Climate assistant
              </h2>
              <p className="text-sm text-white/80">Answers from E-GOX&apos;s documents</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close climate assistant"
              className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-white/10"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </header>

          <p role="status" className="sr-only">
            {announcement(last)}
          </p>

          <div className="flex-1 overflow-y-auto bg-stone-50 px-4 py-4" aria-busy={pending}>
            <AssistantBubble>
              <p>
                Hi! Ask me about trees, soil, water, clean energy or climate in Ethiopia. I answer from E-GOX&apos;s
                documents, show where each answer comes from, and tell you when I don&apos;t know.
              </p>
            </AssistantBubble>
            {turns.length === 0 && (
              <ul aria-label="Suggested questions" className="mt-3 flex flex-col items-start gap-2">
                {starters.map((q) => (
                  <li key={q}>
                    <SuggestionChip question={q} onAsk={ask} disabled={pending} />
                  </li>
                ))}
              </ul>
            )}
            <ol className="mt-4 space-y-4">
              {turns.map((turn, i) => (
                <li key={turn.id} ref={i === turns.length - 1 ? lastTurnRef : undefined} className="space-y-2">
                  <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-forest-600 px-4 py-2.5 break-words text-white">
                    <span className="sr-only">You: </span>
                    {turn.question}
                  </p>
                  <AssistantBubble>
                    <TurnResult turn={turn} onAsk={ask} pending={pending} />
                  </AssistantBubble>
                </li>
              ))}
            </ol>
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 border-t border-stone-200 bg-white p-3">
            <label htmlFor="assistant-question" className="sr-only">
              Your question
            </label>
            <input
              ref={inputRef}
              id="assistant-question"
              type="text"
              autoComplete="off"
              enterKeyHint="send"
              value={draft}
              maxLength={maxLength}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={pending ? "Searching…" : "Ask a question…"}
              className="min-h-11 min-w-0 flex-1 rounded-full border border-stone-200 bg-white px-4 text-base focus:border-forest-600"
            />
            <button
              type="submit"
              disabled={pending || draft.trim().length < 2}
              aria-label="Send question"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-forest-600 text-white hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SendHorizontal aria-hidden="true" className="size-5" />
            </button>
          </form>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-label={open ? "Close climate assistant" : "Open climate assistant"}
        className={`fixed right-4 bottom-4 z-[1100] inline-flex size-14 items-center justify-center rounded-full bg-forest-600 text-white shadow-lg transition-transform hover:scale-105 hover:bg-forest-800 motion-reduce:transition-none sm:right-6 sm:bottom-6 ${
          open ? "max-sm:hidden" : ""
        }`}
      >
        {open ? <X aria-hidden="true" className="size-6" /> : <MessageCircle aria-hidden="true" className="size-6" />}
      </button>
    </div>
  );
}

function AssistantBubble({ children }: { children: ReactNode }) {
  return (
    <div className="w-fit max-w-[92%] rounded-2xl rounded-bl-sm border border-stone-200 bg-white px-4 py-3 text-[0.95rem]">
      {children}
    </div>
  );
}

function TurnResult({ turn, onAsk, pending }: { turn: Turn; onAsk: AskFn; pending: boolean }) {
  const { result } = turn;

  if (result === null) {
    return (
      <p className="flex items-center gap-2 text-stone-600">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
        Searching…
      </p>
    );
  }

  if (result.kind === "error") {
    return (
      <div>
        <p>{result.message}</p>
        <button
          type="button"
          disabled={pending}
          onClick={() => void onAsk(turn.question, turn.id)}
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border border-forest-600 px-4 text-sm font-semibold text-forest-600 hover:bg-mint-50 disabled:opacity-60"
        >
          <RotateCcw aria-hidden="true" className="size-4" /> Retry
        </button>
      </div>
    );
  }

  if (result.kind === "unknown") {
    return (
      <div>
        <p className="font-semibold">I don&apos;t know that yet.</p>
        <p className="mt-1 text-stone-600">
          My documents don&apos;t answer it well enough, and I won&apos;t guess. For a specific project, see its page
          under{" "}
          <Link href="/projects" className="font-semibold text-forest-600 underline">
            Projects
          </Link>
          .
        </p>
        <p className="mt-3 text-sm font-semibold">You could ask:</p>
        <ul className="mt-2 flex flex-col items-start gap-2">
          {result.suggestions.map((q) => (
            <li key={q}>
              <SuggestionChip question={q} onAsk={onAsk} disabled={pending} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <p className="font-semibold">{result.lead}</p>
      {result.more.map((p) => (
        <p key={p} className="mt-2">
          {p}
        </p>
      ))}
      <p className="mt-3 flex items-start gap-1.5 border-t border-stone-200 pt-2 text-sm text-stone-600">
        <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          Source: <cite className="font-semibold text-ink-900 not-italic">{result.source.doc_title}</cite> ›{" "}
          {result.source.section}
        </span>
      </p>
      {/* Close runners-up: when the best match answers a slightly different question, the right one is a tap away. */}
      {result.related.length > 0 && (
        <div className="mt-3 rounded-2xl bg-mint-50 p-3">
          <p className="text-sm font-semibold text-forest-800">Not quite what you asked? These may answer it:</p>
          <ul className="mt-2 flex flex-col items-start gap-2">
            {result.related.map((q) => (
              <li key={q}>
                <SuggestionChip question={q} onAsk={onAsk} disabled={pending} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function SuggestionChip({ question, onAsk, disabled }: { question: string; onAsk: AskFn; disabled: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => void onAsk(question)}
      className="min-h-11 rounded-2xl border border-forest-600 bg-white px-4 py-2 text-left text-sm font-semibold text-forest-600 hover:bg-mint-50 disabled:opacity-60"
    >
      {question}
    </button>
  );
}

function announcement(turn: Turn | undefined): string {
  if (!turn) return "";
  const { result } = turn;
  if (result === null) return "Searching…";
  if (result.kind === "error") return result.message;
  if (result.kind === "unknown") return "I don't know that yet. Suggested questions are listed.";
  return `${result.lead} Source: ${result.source.doc_title}.`;
}
