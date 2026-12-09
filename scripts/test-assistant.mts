/**
 * Runs the assistant's test questions and rewrites knowledge/test-questions.md: `npm run test-assistant`.
 * Uses the same rules as the app (lib/assistant.ts) against the deployed ask Edge Function.
 */
import { writeFile } from "node:fs/promises";
import { MIN_SIMILARITY, type SemanticMatch, isGoodSemantic } from "../lib/assistant.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env");

type Case = { question: string; expect: string | null }; // expected section, or null for "I don't know"
const SETS: { title: string; cases: Case[] }[] = [
  {
    title: "In scope (should answer)",
    cases: [
      { question: "How do trees help fight climate change?", expect: "How do trees help fight climate change?" },
      { question: "Why do planted trees die?", expect: "Why do so many planted trees die?" },
      { question: "How can farmers stop erosion?", expect: "How can farmers reduce soil erosion?" },
      { question: "What causes soil erosion?", expect: "What causes soil erosion?" },
      { question: "What is soil erosion?", expect: "What is soil erosion?" },
      { question: "What is an area exclosure?", expect: "What is an area exclosure?" },
      { question: "What is a watershed?", expect: "What is a watershed?" },
      { question: "How does rainwater harvesting work?", expect: "What is rainwater harvesting?" },
      { question: "Where does Ethiopia get its electricity?", expect: "Where does Ethiopia's electricity come from?" },
      { question: "Can solar power help villages?", expect: "How can solar power help rural communities?" },
      { question: "What are improved cookstoves?", expect: "What are improved cookstoves?" },
      { question: "When is the rainy season in Ethiopia?", expect: "What are Ethiopia's rainy seasons?" },
      { question: "What is the Green Legacy Initiative?", expect: "What is the Green Legacy Initiative?" },
      { question: "Eucalyptus or native trees?", expect: "Native or exotic species: which is better?" },
      { question: "How does the QR tag work?", expect: "How does the digital tree identity work?" },
      { question: "Is the data on E-GOX real?", expect: "Is the data on E-GOX real?" },
      { question: "What is climate adaptation?", expect: "What is climate adaptation?" },
    ],
  },
  {
    title: "Reworded (no shared keywords; keyword search alone would miss most of these)",
    cases: [
      { question: "How do forests capture CO2?", expect: "How do trees help fight climate change?" },
      { question: "Why do seedlings fail to survive?", expect: "Why do so many planted trees die?" },
      { question: "How can I keep my farm soil from washing away?", expect: "How can farmers reduce soil erosion?" },
      { question: "what is the reason to occur soil erosion", expect: "What causes soil erosion?" },
      { question: "Why does soil erosion happen?", expect: "What causes soil erosion?" },
      { question: "Is hydropower the main power source in Ethiopia?", expect: "Where does Ethiopia's electricity come from?" },
      { question: "How do I save water at home?", expect: "How can households save water?" },
      { question: "What happens when I scan the code on a tree?", expect: "How does the digital tree identity work?" },
      { question: "Is cutting fewer trees as important as planting?", expect: "Is protecting existing forest as important as planting trees?" },
    ],
  },
  {
    title: "Out of scope (should say it doesn't know)",
    cases: [
      { question: "What is the capital of France?", expect: null },
      { question: "How do I bake bread?", expect: null },
      { question: "Who won the football match?", expect: null },
      { question: "What is the best stock to buy?", expect: null },
      { question: "How much power does the Grand Renaissance Dam produce?", expect: null },
    ],
  },
  {
    title: "Near misses (sound related, but the documents don't answer them)",
    cases: [
      { question: "Who funded Green Hills?", expect: null },
      { question: "How many trees did Green Hills plant?", expect: null },
      { question: "What is the price of carbon credits?", expect: null },
      { question: "Which company built the Gibe dams?", expect: null },
    ],
  },
];

async function ask(question: string): Promise<SemanticMatch[]> {
  const response = await fetch(`${url}/functions/v1/ask`, {
    method: "POST",
    headers: { Authorization: `Bearer ${anonKey}`, apikey: anonKey!, "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!response.ok) throw new Error(`ask returned ${response.status}: ${await response.text()}`);
  return ((await response.json()) as { matches: SemanticMatch[] }).matches;
}

let passed = 0;
let total = 0;
let sections = "";
for (const { title, cases } of SETS) {
  sections += `## ${title}\n\n| Question | Result | Similarity | As expected |\n|---|---|---|---|\n`;
  for (const { question, expect } of cases) {
    const matches = await ask(question);
    const top = matches[0];
    const answered = top && isGoodSemantic(top) ? top : null;
    const ok = expect === null ? answered === null : answered?.section === expect;
    total++;
    if (ok) passed++;
    const result = answered
      ? `Answered: ${answered.doc_title} › ${answered.section}`
      : `I don't know${top ? ` (closest: ${top.section})` : ""}`;
    sections += `| ${question} | ${result} | ${top ? top.similarity.toFixed(3) : "–"} | ${ok ? "Yes" : "**No**"} |\n`;
  }
  sections += "\n";
}

const header = `# Assistant test questions

Generated by \`npm run test-assistant\` against the deployed \`ask\` Edge Function (gte-small embeddings),
with the cut-off in \`lib/assistant.ts\` (similarity ≥ ${MIN_SIMILARITY}). **${passed} of ${total} as expected.**
Re-run after changing the documents, the embeddings or the cut-off. This file is not loaded into the knowledge base.

`;
await writeFile("knowledge/test-questions.md", header + sections);
console.log(`${passed} of ${total} as expected. Results written to knowledge/test-questions.md`);
