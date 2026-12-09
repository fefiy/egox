// Edge Function "embed-kb": fills kb_chunks.embedding using Supabase's built-in gte-small model.
// Run after `npm run load-kb` (which replaces the rows): `npm run embed-kb`.
// Only a service-role token may call it ("Verify JWT" must stay on: Supabase checks the signature first). POST ?all=1 re-embeds every row, not just new ones.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const model = new Supabase.ai.Session("gte-small");

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  if (tokenRole(req) !== "service_role") {
    return json({ error: "Only the service role can run this." }, 401);
  }

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const all = new URL(req.url).searchParams.get("all") === "1";
  let query = supabase.from("kb_chunks").select("id, section, content").order("id");
  if (!all) query = query.is("embedding", null);
  const { data: rows, error } = await query;
  if (error) return json({ error: error.message }, 500);

  let embedded = 0;
  for (const row of rows) {
    // The heading is phrased as a question, so including it helps questions match their section.
    const embedding = await model.run(`${row.section}\n\n${row.content}`, { mean_pool: true, normalize: true });
    const { error: updateError } = await supabase
      .from("kb_chunks")
      .update({ embedding: JSON.stringify(embedding) })
      .eq("id", row.id);
    if (updateError) return json({ error: `Row ${row.id}: ${updateError.message}`, embedded }, 500);
    embedded++;
  }

  return json({ embedded, total: rows.length });
});

/** Role claim of the caller's JWT. Signature already verified by Supabase (Verify JWT on). */
function tokenRole(req: Request): string | null {
  const token = req.headers.get("Authorization")?.replace(/^Bearer /, "");
  const payload = token?.split(".")[1];
  if (!payload) return null;
  try {
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof decoded.role === "string" ? decoded.role : null;
  } catch {
    return null;
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
