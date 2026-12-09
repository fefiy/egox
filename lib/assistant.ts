/**
 * Assistant rules shared by the server action (app/assistant/actions.ts) and the test script
 * (scripts/test-assistant.mts), so the recorded test results always match what the app does.
 * No imports on purpose: the test script runs this file directly with Node.
 */

export const QUESTION_MAX_LENGTH = 300;

/**
 * Meaning-based search (ask Edge Function, gte-small embeddings): cosine similarity 0–1.
 * Measured: every answerable question, reworded ones included, scored ≥ 0.86; every off-topic
 * question and near miss scored ≤ 0.84 (e.g. "Who funded Green Hills?" 0.82). Set stricter than
 * that gap on purpose: below 0.89 the assistant says it doesn't know, even though a few loosely
 * worded questions that do have an answer (0.86–0.88) then miss it. Re-run
 * `npm run test-assistant` after changing the documents or this value.
 */
export const MIN_SIMILARITY = 0.89;

/**
 * Keyword fallback (search_kb), used only when the Edge Function can't be reached.
 * `coverage` is the share of the question's words a section contains: two thirds keeps
 * paraphrases but rejects questions that only share generic words with a section.
 */
export const MIN_COVERAGE = 0.66;
/** Floor on ts_rank_cd, so a word that only appears once in passing isn't treated as an answer. */
export const MIN_RANK = 0.5;

export const STARTER_QUESTIONS = [
  "Why do so many planted trees die?",
  "What is an area exclosure?",
  "When is the rainy season in Ethiopia?",
  "How can solar power help rural communities?",
];

export type KbMatch = { source_file: string; doc_title: string; section: string; content: string };
export type SemanticMatch = KbMatch & { similarity: number };
export type KeywordMatch = KbMatch & { rank: number; coverage: number };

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

export const isGoodSemantic = (m: SemanticMatch) => m.similarity >= MIN_SIMILARITY;
export const isGoodKeyword = (m: KeywordMatch) => m.coverage >= MIN_COVERAGE && m.rank >= MIN_RANK;

/**
 * Turns ranked matches (best first) into an answer, or "I don't know" when none is good enough.
 * Weak matches are still the closest topics we have, so they become suggestions.
 */
export function toAskResult<M extends KbMatch>(matches: M[], isGood: (m: M) => boolean): AskResult {
  const good = matches.filter(isGood);
  const best = good[0];

  if (!best) {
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
