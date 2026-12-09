"use server";

import { z } from "zod";
import { MIN_COVERAGE, MIN_RANK, QUESTION_MAX_LENGTH, STARTER_QUESTIONS } from "@/lib/assistant";
import { createPublicClient } from "@/lib/supabase/server";

export type AskResult =
  | {
      kind: "answer";
      /** First sentence: the direct answer. */
      lead: string;
      /** The rest of the section, by paragraph. */
      more: string[];
      source: { doc_title: string; section: string; source_file: string };
      related: string[];
    }
  | { kind: "unknown"; suggestions: string[] }
  | { kind: "error"; message: string };

type Match = { source_file: string; doc_title: string; section: string; content: string; rank: number; coverage: number };

const questionSchema = z.string().trim().min(2, "Type a question first.").max(QUESTION_MAX_LENGTH);

/**
 * Retrieval only: finds the best-matching section of the knowledge base and returns it with its source.
 * Nothing is generated, so an answer is always text someone wrote and can check. When no section
 * covers the question well enough, it says so instead of guessing.
 */
export async function askQuestion(question: string): Promise<AskResult> {
  const parsed = questionSchema.safeParse(question);
  if (!parsed.success) {
    return { kind: "error", message: parsed.error.issues[0]?.message ?? "That question can't be searched." };
  }

  const { data, error } = await createPublicClient().rpc("search_kb", { q: parsed.data, max_results: 4 });
  if (error) return { kind: "error", message: "The knowledge base couldn't be searched. Try again." };

  const matches = data as Match[];
  const good = matches.filter((m) => m.coverage >= MIN_COVERAGE && m.rank >= MIN_RANK);
  const best = good[0];

  if (!best) {
    // Weak matches are still the closest topics we have; otherwise fall back to starter questions.
    const nearby = matches.map((m) => m.section);
    return { kind: "unknown", suggestions: (nearby.length > 0 ? nearby : STARTER_QUESTIONS).slice(0, 3) };
  }

  const paragraphs = best.content.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim());
  const [first, ...rest] = paragraphs;
  const sentenceEnd = first.search(/[.!?](\s|$)/);
  const lead = sentenceEnd === -1 ? first : first.slice(0, sentenceEnd + 1);
  const remainder = first.slice(lead.length).trim();

  return {
    kind: "answer",
    lead,
    more: [remainder, ...rest].filter(Boolean),
    source: { doc_title: best.doc_title, section: best.section, source_file: best.source_file },
    related: good.slice(1, 3).map((m) => m.section),
  };
}
