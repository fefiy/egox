import "server-only";
import { createPublicClient } from "@/lib/supabase/server";

export const QUESTION_MAX_LENGTH = 300;

/**
 * search_kb returns `coverage`: the share of the question's words that a section contains.
 * Two thirds keeps paraphrases ("how can farmers stop erosion" → 2 of 3 words) but rejects
 * questions that only share generic words with a section ("How many trees did Green Hills plant?"
 * → 3 of 5). Tuned against knowledge/test-questions.md; re-run those after changing it.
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

export type KnowledgeDoc = { source_file: string; doc_title: string; sections: string[] };

/** The documents the assistant can answer from, for the "What I know" list. */
export async function listKnowledge(): Promise<KnowledgeDoc[]> {
  const { data, error } = await createPublicClient()
    .from("kb_chunks")
    .select("source_file, doc_title, section")
    .order("id");
  if (error) throw new Error(`Couldn't load the knowledge base: ${error.message}`);

  const docs = new Map<string, KnowledgeDoc>();
  for (const row of data) {
    const doc: KnowledgeDoc = docs.get(row.source_file) ?? { source_file: row.source_file, doc_title: row.doc_title, sections: [] };
    doc.sections.push(row.section);
    docs.set(row.source_file, doc);
  }
  return [...docs.values()];
}
