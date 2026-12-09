import "server-only";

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

