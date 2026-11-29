# LUQMA — Lovable Migration Preparation

## Objective
Prepare the existing restaurant application for a new Lovable-managed project while preserving the current GitHub repository, Supabase project, production data, and current Vercel deployment until the replacement passes acceptance tests.

## Current source of truth
- Existing GitHub repository: `ahmedfouaadqi-glitch/city-food-basmaya`
- Existing Supabase project ref: `lckumqvlxnvbatigoxww`
- Existing Supabase project status at inspection: `ACTIVE_HEALTHY`
- Existing Vercel project: `city-food-basmaya`
- Production branch: `main`
- Existing database is shared and MUST NOT be reset, recreated, or migrated destructively.

## Verified database inventory
The public schema currently includes:
- `city_food_categories` (5 rows)
- `city_food_products` (14 rows)
- `city_food_delivery_areas` (1 row)
- `city_food_orders` (1 row)
- `city_food_order_items` (2 rows)
- `city_food_order_status_events` (5 rows)
- `city_food_settings` (6 rows)
- `city_food_order_tracking` (1 row)
- `city_food_order_revisions` (0 rows)
- `city_food_notifications` (5 rows)
- `city_food_admins` (0 rows)

RLS is enabled on the inspected tables. Preserve the existing schema and policies. Do not expose admin or customer records in public client queries.

## Lovable-compatible target structure
Use a conventional Vite + React + TypeScript project structure:
- `src/app/` — application bootstrap, providers, route composition
- `src/pages/` — storefront, checkout, tracking, admin
- `src/components/` — shared UI and domain components
- `src/features/catalog/` — categories and products
- `src/features/cart/` — cart state and pricing display
- `src/features/checkout/` — address, map selection, order submission
- `src/features/orders/` — tracking and status timeline
- `src/features/admin/` — protected management UI
- `src/lib/supabase/` — typed Supabase client and generated DB types
- `src/lib/api/` — typed wrappers around existing Edge Function contracts
- `src/styles/` — global styles and tokens
- `public/` — logo, manifest, icons, static assets
- `supabase/functions/` — existing Edge Functions, retained and versioned

## Integration constraints
1. Reuse the existing Supabase project and its current URL/key configuration; never put service-role secrets in browser code.
2. Preserve the existing Edge Function request/response contracts until compatibility tests prove a safe replacement.
3. Keep server-side price validation and order creation authoritative.
4. Preserve tracking-token verification; do not query private order rows directly from an unauthenticated browser.
5. Preserve existing product/category IDs and sort order.
6. Keep the customer storefront public, but require authorization for admin operations and customer PII.
7. Keep OpenStreetMap/Leaflet map selection functional; persist coordinates in dedicated columns only through a reviewed additive migration.
8. Keep Vercel production active until Lovable preview passes end-to-end tests.
9. Do not copy production secrets into GitHub, documentation, prompts, or public environment variables.
10. No destructive SQL, bulk data rewrite, or production deployment during migration preparation.

## Required acceptance tests
- Catalog reads from the existing database.
- Category/product ordering is stable after edits and reloads.
- Cart totals are consistent with server-side prices.
- Order creation produces exactly one order and its item rows.
- Tracking token reveals only the matching order.
- Admin authorization gates all administrative actions.
- Status updates create status-event and notification records.
- Address text and map coordinates survive round-trip.
- Mobile/tablet/desktop layouts work.
- PWA install and update behavior is verified.
- Browser console and network show no fatal startup errors.

## Migration sequence
1. Create a new Lovable project in the user's Lovable workspace (external account action; not performed by this repository).
2. Connect that project to a dedicated GitHub repository created from this reviewed source.
3. Import/rebuild the UI in Lovable using the structure above.
4. Configure the existing Supabase project connection with public anon key only in the client.
5. Add server secrets only to Supabase Edge Function secrets / secure server environment.
6. Run read-only schema compatibility checks.
7. Run Preview acceptance tests with controlled test orders.
8. Review diffs and data impact.
9. Switch production domain only after explicit release approval.

## Current limitation
This document prepares the repository and migration contract. It does not create a Lovable workspace project or connect GitHub to Lovable. Those actions require an authenticated Lovable workspace connection.
