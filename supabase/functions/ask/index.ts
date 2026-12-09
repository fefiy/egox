// Edge Function "ask": turns a question into a gte-small embedding and returns the closest
// knowledge-base sections with their similarity (0–1). Retrieval only: nothing is generated.
// The app decides the "I don't know" cut-off. Body: { "question": string }.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const MAX_LENGTH = 300;
const model = new Supabase.ai.Session("gte-small");

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  let question: unknown;
  try {
    ({ question } = await req.json());
  } catch {
    return json({ error: "Send JSON: { \"question\": \"...\" }" }, 400);
  }
  if (typeof question !== "string" || question.trim().length < 2 || question.length > MAX_LENGTH) {
    return json({ error: `Question must be 2–${MAX_LENGTH} characters.` }, 400);
  }

  const embedding = await model.run(question.trim(), { mean_pool: true, normalize: true });

  // Anon key: match_kb_chunks is read-only and granted to anon.
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.rpc("match_kb_chunks", {
    query_embedding: JSON.stringify(embedding),
    match_count: 4,
  });
  if (error) return json({ error: error.message }, 500);

  return json({ matches: data });
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
