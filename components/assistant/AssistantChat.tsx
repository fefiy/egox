"use client";

import { BookOpen, FileText, LoaderCircle, RotateCcw, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { type AskResult, askQuestion } from "@/app/assistant/actions";
import { buttonBase, buttonStyles } from "@/components/ui/ButtonLink";

type KnowledgeDoc = { source_file: string; doc_title: string; sections: string[] };
type Turn = { id: number; question: string; result: AskResult | null };

type Props = { docs: KnowledgeDoc[]; starters: string[]; maxLength: number };

const NETWORK_ERROR: AskResult = {
  kind: "error",
  message: "Couldn't reach the assistant. Check your connection and try again.",
};

export function AssistantChat({ docs, starters, maxLength }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const nextId = useRef(1);
  const lastTurnRef = useRef<HTMLLIElement>(null);

  const pending = turns.some((t) => t.result === null);
  const last = turns.at(-1);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lastTurnRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [turns.length, last?.result]);

  async function ask(question: string, retryId?: number) {
    const q = question.trim();
    if (pending) return;
    if (q.length < 2) {
      setHint("Type a question first.");
      return;
    }
    setHint(null);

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
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <section aria-labelledby="chat-heading" className="rounded-2xl border border-stone-200 bg-white">
        <h2 id="chat-heading" className="sr-only">
          Conversation
        </h2>
        <p role="status" className="sr-only">
          {announcement(last)}
        </p>

        <div className="min-h-72 p-4 sm:p-6">
          {turns.length === 0 ? (
            <div>
              <p className="text-stone-600">
                Ask about trees, soil, water, clean energy or climate in Ethiopia. Try one of these:
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {starters.map((q) => (
                  <li key={q}>
                    <SuggestionChip question={q} onAsk={ask} disabled={pending} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol className="space-y-6">
              {turns.map((turn, i) => (
                <li key={turn.id} ref={i === turns.length - 1 ? lastTurnRef : undefined} className="space-y-3">
                  <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-forest-600 px-4 py-2.5 break-words text-white">
                    <span className="sr-only">You asked: </span>
                    {turn.question}
                  </p>
                  <div className="max-w-[95%] rounded-2xl rounded-bl-sm bg-mint-50 px-4 py-3">
                    <TurnResult turn={turn} onAsk={ask} pending={pending} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        <form onSubmit={onSubmit} className="border-t border-stone-200 p-4 sm:p-6">
          <label htmlFor="question" className="font-semibold">
            Your question
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="question"
              name="question"
              type="text"
              autoComplete="off"
              value={draft}
              maxLength={maxLength}
              onChange={(e) => {
                setDraft(e.target.value);
                if (hint) setHint(null);
              }}
              placeholder="e.g. How can farmers reduce soil erosion?"
              aria-describedby="question-help"
              aria-invalid={hint ? true : undefined}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-4 text-base focus:border-forest-600"
            />
            <button
              type="submit"
              disabled={pending || draft.trim().length === 0}
              className={`${buttonBase} ${buttonStyles.primary} shrink-0`}
            >
              <SendHorizontal aria-hidden="true" className="size-4" />
              <span className="max-sm:sr-only">Ask</span>
            </button>
          </div>
          <p id="question-help" className={`mt-2 text-sm ${hint ? "font-semibold text-soil-600" : "text-stone-600"}`}>
            {hint ??
              (pending
                ? "Searching… you can ask again when this answer arrives."
                : draft.length > maxLength - 50
                  ? `${draft.length} of ${maxLength} characters`
                  : "Answers come only from the documents listed under What I know.")}
          </p>
        </form>
      </section>

      <aside aria-labelledby="known-heading" className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
        <h2 id="known-heading" className="flex items-center gap-2 text-lg font-bold">
          <BookOpen aria-hidden="true" className="size-5 text-forest-600" /> What I know
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          {docs.length} documents written for E-GOX. Open one to ask about any of its topics.
        </p>
        <ul className="mt-4 space-y-2">
          {docs.map((doc) => (
            <li key={doc.source_file}>
              <details className="group rounded-xl border border-stone-200">
                <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 font-semibold">
                  {doc.doc_title}
                  <span className="text-sm font-normal text-stone-600">{doc.sections.length} topics</span>
                </summary>
                <ul className="space-y-1 border-t border-stone-200 p-2">
                  {doc.sections.map((section) => (
                    <li key={section}>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => void ask(section)}
                        className="min-h-11 w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-mint-50 disabled:opacity-60"
                      >
                        {section}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

type AskFn = (question: string, retryId?: number) => Promise<void>;

function TurnResult({ turn, onAsk, pending }: { turn: Turn; onAsk: AskFn; pending: boolean }) {
  const { result } = turn;

  if (result === null) {
    return (
      <p className="flex items-center gap-2 text-stone-600">
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
        Searching the knowledge base…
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
          className={`${buttonBase} ${buttonStyles.secondary} mt-3 bg-white`}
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
          None of my documents answer it well enough, and I won&apos;t guess. For a specific project&apos;s details,
          see its page under{" "}
          <Link href="/projects" className="font-semibold text-forest-600 underline">
            Projects
          </Link>
          .
        </p>
        <p className="mt-3 text-sm font-semibold">Topics I can answer:</p>
        <ul className="mt-2 flex flex-wrap gap-2">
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
      <p className="mt-3 flex items-start gap-1.5 text-sm text-stone-600">
        <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          Source: <cite className="font-semibold not-italic text-ink-900">{result.source.doc_title}</cite> ›{" "}
          {result.source.section}
        </span>
      </p>
      {result.related.length > 0 && (
        <>
          <p className="mt-3 text-sm font-semibold">Related:</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {result.related.map((q) => (
              <li key={q}>
                <SuggestionChip question={q} onAsk={onAsk} disabled={pending} />
              </li>
            ))}
          </ul>
        </>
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
      className="min-h-11 rounded-full border border-forest-600 bg-white px-4 py-2 text-left text-sm font-semibold text-forest-600 hover:bg-mint-50 disabled:opacity-60"
    >
      {question}
    </button>
  );
}

function announcement(turn: Turn | undefined): string {
  if (!turn) return "";
  const { result } = turn;
  if (result === null) return "Searching the knowledge base…";
  if (result.kind === "error") return result.message;
  if (result.kind === "unknown") return "I don't know that yet. Suggested topics are listed.";
  return `${result.lead} Source: ${result.source.doc_title}.`;
}
