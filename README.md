# E-GOX: Ethiopia Green Opportunity Exchange (demo prototype)

A web prototype that makes environmental action in Ethiopia **visible, accessible and traceable**: discover
initiatives, explore projects, follow QR-tagged trees, ask a climate assistant, and manage records.

> **Demo prototype.** All projects, trees, people and records are fictional and illustrative: not official, not
> verified, and not endorsed by any institution.

**Status:** landing page, projects, climate map, tree identity pages with QR tags, climate assistant and the management dashboard all work. Design decisions, assumptions and limitations are in [ARCHITECTURE.md](ARCHITECTURE.md).

**Climate assistant:** a chat bubble in the bottom-right corner of every page. Retrieval only: it returns the best-matching section of the documents in `knowledge/` with its source, and says it doesn't know when nothing matches well enough. Search is by meaning: the `ask` Supabase Edge Function embeds the question with Supabase's built-in `gte-small` model (no API key) and finds the closest section with pgvector. If the function can't be reached, the app falls back to Postgres keyword search. Recorded test results are in `knowledge/test-questions.md`.

**Dashboard demo access:** open `/dashboard` and use passcode `egox-demo` (shown on the login screen). This is a demo gate, not real authentication.

## Stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Supabase (Postgres, pgvector, Edge Functions) · Leaflet + OpenStreetMap · Vercel

## Supabase Edge Functions

The assistant uses two functions in `supabase/functions/`: `ask` (search by meaning) and `embed-kb` (creates embeddings; service role only). Deploy both with "Verify JWT" on, either in the dashboard editor or with `npx supabase functions deploy ask` and `npx supabase functions deploy embed-kb`. The database needs the pgvector column and `match_kb_chunks` function from the kb_embeddings migration.

## Local setup

1. Install Node.js 20+ and Git.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template and fill in your Supabase values:
   ```bash
   cp .env.example .env.local
   ```
4. Set up the database: in the Supabase SQL Editor, run the files in `supabase/migrations/` in name order, then
   `supabase/seed.sql` (loads the fictional demo data). Then load the assistant's documents with
   `npm run load-kb` and `npm run embed-kb`, after deploying the Edge Functions (see above). These scripts read
   `.env`, so copy your values there too.
5. Start the dev server and open http://localhost:3000:
   ```bash
   npm run dev
   ```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run reset-demo` | Restore the fictional demo data (undo dashboard changes) |
| `npm run load-kb` | Load `knowledge/*.md` into the assistant's search table (run after editing the documents; clears embeddings) |
| `npm run embed-kb` | Create embeddings for the loaded sections via the `embed-kb` Edge Function (run after `load-kb`) |
| `npm run test-assistant` | Run the assistant's test questions and rewrite `knowledge/test-questions.md` |
