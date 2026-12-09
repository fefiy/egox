/**
 * Loads the assistant's knowledge base: `npm run load-kb`.
 * Splits every knowledge/*.md file on its "## " headings (one row per section) and replaces the
 * contents of kb_chunks. Uses the service role key (server-only, never in the browser).
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
}

type Chunk = { source_file: string; doc_title: string; section: string; content: string };

const dir = path.resolve("knowledge");
const files = (await readdir(dir)).filter((f) => f.endsWith(".md") && f !== "test-questions.md").sort();

const chunks: Chunk[] = [];
for (const file of files) {
  const text = (await readFile(path.join(dir, file), "utf8")).replace(/\r\n/g, "\n");
  const title = text.match(/^# (.+)$/m)?.[1].trim();
  if (!title) throw new Error(`${file} has no "# " title`);
  for (const part of text.split(/^## /m).slice(1)) {
    const [heading, ...body] = part.split("\n");
    const content = body.join("\n").trim();
    if (!heading.trim() || !content) throw new Error(`${file} has an empty section`);
    chunks.push({ source_file: file, doc_title: title, section: heading.trim(), content });
  }
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

const { error: deleteError } = await supabase.from("kb_chunks").delete().gte("id", 0);
if (deleteError) throw new Error(`Couldn't clear kb_chunks: ${deleteError.message}`);

const { error: insertError } = await supabase.from("kb_chunks").insert(chunks);
if (insertError) {
  console.error(`Load failed: ${insertError.message}`);
  process.exitCode = 1;
} else {
  console.log(`Loaded ${chunks.length} sections from ${files.length} documents.`);
}
