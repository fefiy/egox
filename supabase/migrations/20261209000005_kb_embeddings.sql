-- Assistant v2: meaning-based search. Paste into Supabase → SQL Editor → Run.
-- Embeddings come from the built-in gte-small model (384 numbers per text) in the embed-kb Edge Function.

create extension if not exists vector with schema extensions;

alter table kb_chunks add column if not exists embedding extensions.vector(384);

-- Closest sections to a question's embedding. Vectors are normalised, so cosine similarity
-- = 1 - cosine distance (<=>). The "I don't know" cut-off is applied by the app, not here,
-- so weak matches can still be offered as suggestions.
create or replace function match_kb_chunks(query_embedding extensions.vector(384), match_count int default 4)
returns table (
  id bigint, source_file text, doc_title text, section text, content text, similarity real
)
language sql
stable
set search_path = public, extensions
as $$
  select k.id, k.source_file, k.doc_title, k.section, k.content,
         (1 - (k.embedding <=> query_embedding))::real as similarity
  from kb_chunks k
  where k.embedding is not null
  order by k.embedding <=> query_embedding
  limit least(match_count, 10);
$$;

grant execute on function match_kb_chunks(extensions.vector, int) to anon, authenticated, service_role;
