/**
 * Creates embeddings for the assistant's knowledge base: `npm run embed-kb` (add `-- --all` to redo every row).
 * Calls the embed-kb Edge Function with the service role key (server-only, never in the browser).
 * `npm run load-kb` replaces the rows and clears their embeddings, so run this after it.
 *
 * On the free plan one call runs out of CPU after about 12 sections (HTTP 546). Every finished row is
 * saved, so the script simply calls again until nothing is left, stopping if a call makes no progress.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function missing(): Promise<number> {
  const { count, error } = await supabase.from("kb_chunks").select("id", { count: "exact", head: true }).is("embedding", null);
  if (error) throw new Error(`Couldn't count rows: ${error.message}`);
  return count ?? 0;
}

if (process.argv.includes("--all")) {
  const { error } = await supabase.from("kb_chunks").update({ embedding: null }).gte("id", 0);
  if (error) throw new Error(`Couldn't clear embeddings: ${error.message}`);
}

let left = await missing();
const total = left;
while (left > 0) {
  const response = await fetch(`${url}/functions/v1/embed-kb`, {
    method: "POST",
    headers: { Authorization: `Bearer ${serviceKey}` },
  });
  const before = left;
  left = await missing();
  if (!response.ok && response.status !== 546) {
    console.error(`Embedding failed (${response.status}): ${await response.text()}`);
    process.exitCode = 1;
    break;
  }
  if (left === before) {
    console.error(`No progress (${response.status}): ${await response.text()}`);
    process.exitCode = 1;
    break;
  }
  console.log(`Embedded ${total - left} of ${total}…`);
}

if (!process.exitCode) console.log(total === 0 ? "Every section already has an embedding." : "All sections embedded.");
