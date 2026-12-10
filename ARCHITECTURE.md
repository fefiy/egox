# Architecture & assumptions

A short note on how the E-GOX demo is built, the decisions behind it, what it assumes, and where it stops.
See [README.md](README.md) for setup.

## Overview

```
Browser ──► Next.js 16 on Vercel (App Router, Server Components, Server Actions)
              │  reads: anon key (SELECT only)          writes: service-role key (server-only)
              ▼                                           ▼
            Supabase Postgres ◄──────────── RPCs: change_status, add_monitoring_check, reset_demo_data
              ▲
              │  match_kb_chunks (pgvector)
            Supabase Edge Function "ask" (gte-small embeddings, no API key)
```

- **Pages are server-rendered.** Server Components read Supabase directly with the public anon key
  (`lib/supabase/server.ts`). Cache Components (`cacheComponents: true`) stream the static shell first;
  dashboard writes call `revalidatePath` so public pages (tree profile, project, map) show changes at once.
- **Only the server writes.** Dashboard Server Actions use the service-role client (`lib/supabase/admin.ts`,
  marked `server-only` so the build fails if it is ever imported into client code). The anon key has
  `SELECT` grants only.
- **The map** is Leaflet + OpenStreetMap tiles, loaded client-side only. Projects carry their own lat/lng.

## Data model

| Table | Purpose |
|---|---|
| `projects` | Initiatives: category, status, region, lat/lng, description |
| `trees` | Tagged trees (`EGX-TR-0001`): species, planting date, location, fictional contributor, status, project |
| `tree_monitoring` | Dated checks: height, health, note, who recorded it |
| `status_events` | Audit trail of every status change on a project or tree, with optional note |
| `kb_chunks` | Assistant knowledge base: one row per section of `knowledge/*.md`, with full-text and vector (384-d) columns |

Statuses and categories are Postgres enums, mirrored in `lib/types.ts` / `lib/constants.ts` and validated with zod.

## Key decisions and tradeoffs

**Tree identity and QR codes.** Each tree has a short human code; the QR (generated server-side as SVG by
`qrcode`) encodes `NEXT_PUBLIC_SITE_URL/trees/<code>`, so any phone camera opens the public profile with no app.
Codes typed loosely ("egx-tr-1", "1") are normalised (`lib/tree-code.ts`). Tags can be printed from the tree page.

**Safe, traceable writes.** Status changes and monitoring checks go through Postgres functions that run in one
transaction and write an audit row in `status_events`. Each form submit carries a `request_id`, so a retry or
double-click never records twice. Status changes send the status the user saw (`expectedFrom`); if someone else
changed it meanwhile, the user gets a conflict message instead of silently overwriting it. Every Server Action
re-checks demo access and validates input with zod, because an action is a public POST endpoint.

**Retrieval-only assistant (no generated text).** The brief asks to cite sources and admit unknown answers.
Rather than prompt an LLM and hope it stays grounded, the assistant only ever returns a real section of the
knowledge base with its document and heading:

1. The `ask` Edge Function embeds the question with Supabase's built-in `gte-small` model (free, no API key).
2. `match_kb_chunks` finds the closest sections by cosine similarity with pgvector.
3. `lib/assistant.ts` answers only if similarity ≥ 0.89; otherwise it says it doesn't know and suggests nearby topics.
4. If the Edge Function is unreachable, it falls back to Postgres full-text search with its own thresholds.

The 0.89 cut-off was set from measured scores (answerable questions ≥ 0.86, off-topic ≤ 0.84) and deliberately
errs toward "I don't know". `npm run test-assistant` re-runs the test set and records results in
`knowledge/test-questions.md`. Tradeoff: answers are extracts, not conversational replies, and cannot combine
two sections.

**Demo access, not authentication.** The dashboard is behind a passcode cookie (`proxy.ts` redirects;
actions re-check). The passcode is printed on the login screen so reviewers are never blocked. This keeps casual
visitors out of the write tools without the cost of a real auth system.

**Resettable demo data.** `npm run reset-demo` calls `reset_demo_data()` to restore the fictional seed, so the
demo can be rehearsed and restored before the interview.

## Assumptions

- All projects, trees, contributors and checks are fictional; nothing is official, verified or endorsed.
- One trusted demo operator edits data; there are no user accounts or roles.
- The knowledge base is small (six Markdown documents) and written for this demo, not sourced from institutions.
- Users are on modern browsers with internet access (map tiles and the assistant need the network).
- Ethiopia-first: locations, regions and examples are Ethiopian; English only for now.

## Limitations

- **No real authentication or authorisation.** Anyone who reads the passcode can edit. Row Level Security is off
  and table grants are the only gate (anon = read-only). For real use: Supabase Auth, roles, and RLS policies
  (the SQL to enable them is noted in the first migration).
- **Assistant is extractive only.** It can't summarise across sections, hold multi-turn context, or answer anything
  outside its six documents. A few loosely worded but answerable questions fall below the cut-off.
- **No offline / field mode.** Monitoring checks need a connection; no photo uploads or GPS capture on site.
- **No moderation or verification workflow** for monitoring data: any check entered is shown as recorded.
- **No automated tests** beyond the assistant's recorded question set; flows were tested by hand.
- **English only**; no Amharic or other local-language UI yet.
- **QR codes depend on the deployed URL.** Codes printed against one domain break if the site moves.
- **Map** uses public OpenStreetMap tiles without caching or clustering; fine for tens of projects, not thousands.

## What I'd do next

Supabase Auth with organisation roles and RLS; Amharic UI; offline-capable monitoring with photos and GPS;
verification states on checks; an LLM layer on top of the existing retrieval that may only quote cited sections.
