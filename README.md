# Pantry

Six kitchens on one street, a basket, and a bicycle to follow to your door.

**Live:** https://pantry-three-zeta.vercel.app

## What it does

- Every kitchen is a shopfront with its own awning, and thirty dishes drawn from above, all of them in code
- A basket that belongs to one kitchen at a time, and asks before it starts again
- The order followed live: taken, on the stove, on the bicycle, at the door; a minute takes six seconds so nobody waits
- The same again in one press, and stars once it has arrived
- No account needed: a visitor becomes a guest, and keeps everything if they sign up later

## How it is built

- Next.js 16 (App Router): pages are Server Components, changes are server actions, and forms work before the scripts arrive
- Supabase for accounts and data, reached only from the server. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Tailwind CSS 4, Radix UI, Zod
- English and Arabic, light and dark, each language with its own addresses
- Prices, fees and the smallest order are decided in `place()`, whatever the browser says
- An order can be rated only after it has arrived; the database does the counting

## Run it

```bash
pnpm install
cp .env.example .env.local   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `pantry` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins**.

`pnpm check` runs the formatting, lint, type and test checks.
