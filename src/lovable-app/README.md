# LUQMA — Lovable-ready React application

This folder is the isolated React 19 + TypeScript + Vite application intended to be selected as the project root when importing this repository into Lovable.

## Existing backend
Connect this app to the existing Supabase project `lckumqvlxnvbatigoxww`. Do not create a new Supabase project and do not run database reset/migration commands.

Set the following in Lovable Project Settings → Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (the existing publishable/anon key only)

Never put the service-role key in frontend variables.

## Local development
```bash
cp .env.example .env.local
npm install
npm run dev
```

## Build checks
```bash
npm run typecheck
npm run build
```

## Current implementation scope
- React + TypeScript application bootstrap.
- Arabic RTL responsive storefront shell.
- Catalog reads from the existing `city_food_categories` and `city_food_products` tables with deterministic ordering.
- Explicit configuration and database-policy errors rather than a blank screen.

## Not yet migrated
Checkout, tracking, admin, notification UX, map picker, PWA, and order mutations remain in the legacy application/Edge Function. Port these incrementally and preserve the existing API and database contracts. Do not switch production until the complete acceptance suite passes.
