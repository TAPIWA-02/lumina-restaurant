# Lumina

Restaurant website built with Next.js 16, Tailwind CSS 4 and Supabase.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev
```

Open http://localhost:3000.

## Reservations

The booking form posts to a server action (`app/actions.ts`) that validates the
request and inserts it into the Supabase `reservations` table.

1. Create the table and its security policy by running `supabase/schema.sql`
   in the Supabase SQL editor.
2. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env.local`, and in the
   Vercel project's Environment Variables for production.

Without those variables the site still works and the form asks guests to call.

## Content

The menu, opening hours and restaurant copy live in `lib/content.ts`.

## Deploy

Pushing to `main` deploys to Vercel through the GitHub integration.
