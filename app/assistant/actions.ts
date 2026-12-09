"use server";

import { z } from "zod";
import {
  type AskResult,
  type KeywordMatch,
  type SemanticMatch,
  QUESTION_MAX_LENGTH,
  isGoodKeyword,
  isGoodSemantic,
  toAskResult,
} from "@/lib/assistant";
import { requireEnv } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

const questionSchema = z.string().trim().min(2, "Type a question first.").max(QUESTION_MAX_LENGTH);

/** Long enough for a cold start of the Edge Function; after that the keyword search takes over. */
const ASK_TIMEOUT_MS = 8000;

/**
 * Retrieval only: finds the best-matching section of the knowledge base and returns it with its source.
 * Nothing is generated, so an answer is always text someone wrote and can check. When no section
 * matches well enough, it says so instead of guessing.
 *
 * Search by meaning first (the `ask` Edge Function: gte-small embeddings + pgvector). If that can't
 * be reached or has no embeddings yet, fall back to Postgres keyword search so the chat keeps working.
 */
export async function askQuestion(question: string): Promise<AskResult> {
  const parsed = questionSchema.safeParse(question);
  if (!parsed.success) {
    return { kind: "error", message: parsed.error.issues[0]?.message ?? "That question can't be searched." };
  }

  const semantic = await searchByMeaning(parsed.data);
  if (semantic) return toAskResult(semantic, isGoodSemantic);

  const { data, error } = await createPublicClient().rpc("search_kb", { q: parsed.data, max_results: 4 });
  if (error) return { kind: "error", message: "The knowledge base couldn't be searched. Try again." };
  return toAskResult(data as KeywordMatch[], isGoodKeyword);
}

/** Matches from the ask Edge Function, or null when it fails, times out or returns nothing. */
async function searchByMeaning(question: string): Promise<SemanticMatch[] | null> {
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  try {
    const response = await fetch(`${url}/functions/v1/ask`, {
      method: "POST",
      headers: { Authorization: `Bearer ${anonKey}`, apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal: AbortSignal.timeout(ASK_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error(`ask Edge Function returned ${response.status}; using keyword search.`);
      return null;
    }
    const body = (await response.json()) as { matches?: SemanticMatch[] };
    return Array.isArray(body.matches) && body.matches.length > 0 ? body.matches : null;
  } catch (error) {
    console.error("ask Edge Function unreachable; using keyword search.", error);
    return null;
  }
}
