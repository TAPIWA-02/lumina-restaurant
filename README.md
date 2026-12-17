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

Guests pick a date, then a time from the slots the restaurant is open
(last seating 90 minutes before closing, bookings up to 90 days ahead).
The form posts to a server action (`app/actions.ts`) that checks every field
again and inserts the booking into the Supabase `reservations` table. A hidden
field catches spam bots.

1. Run `supabase/schema.sql` in the Supabase SQL editor. It creates the table,
   or adds the new columns (time, phone, notes, status) to an existing one,
   and allows the public to add bookings but not read them.
2. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env.local`, and in the
   Vercel project's Environment Variables for production.

Without those variables the site still works and the form asks guests to call.

## Content

| What | Where |
| --- | --- |
| Name, tagline, menu, prices, contact details | `lib/content.ts` |
| Opening hours (also drive the booking times) | `lib/booking.ts` |
| Site address used for SEO | `NEXT_PUBLIC_SITE_URL`, or `siteUrl` in `lib/content.ts` |

## What's included

- Sitemap, robots.txt, generated social share image and favicon
- Restaurant structured data (schema.org) for search results
- Security headers (`next.config.ts`)
- Mobile menu, skip link, keyboard focus styles, reduced-motion support

## Deploy

Pushing to `main` deploys to Vercel through the GitHub integration.
`vercel.json` pins the framework to Next.js.
