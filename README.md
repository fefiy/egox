# E-GOX: Ethiopia Green Opportunity Exchange (demo prototype)

A web prototype that makes environmental action in Ethiopia **visible, accessible and traceable**: discover
initiatives, explore projects, follow QR-tagged trees, ask a climate assistant, and manage records.

> **Demo prototype.** All projects, trees, people and records are fictional and illustrative: not official, not
> verified, and not endorsed by any institution.

**Status:** tree identity pages with QR tags and the management dashboard work. Landing page, projects, map and assistant are in progress.

**Dashboard demo access:** open `/dashboard` and use passcode `egox-demo` (shown on the login screen). This is a demo gate, not real authentication.

## Stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Supabase (Postgres) · Leaflet + OpenStreetMap · Vercel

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
4. Start the dev server and open http://localhost:3000:
   ```bash
   npm run dev
   ```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
