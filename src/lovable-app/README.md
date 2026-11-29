# مطعمكم — React storefront migration

## Brand identity contract
- Brand name: **مطعمكم**. Keep the Arabic wordmark; do not reintroduce لقمة, LUQMA, or CITY FOOD in customer-facing UI.
- Primary wordmark: `public/logo.svg`; used by the React header and footer.
- App mark: `public/icon.svg`; used for the browser favicon, PWA manifest and push notifications.
- Typography: RTL Arabic UI using IBM Plex Sans Arabic; SVG wordmark includes Arabic-capable system fallbacks.
- Canonical palette (keep these tokens consistent across screens):
  - Primary burgundy: `#8f102d`
  - Deep burgundy: `#4b1023`
  - Warm ivory: `#fbf7f0`
  - Logo cream: `#fbf4eb`
  - Gold: `#c08a2c`
  - Muted text: `#82716c`
  - Borders: `#eadfd3`
- Use the attached arch-and-serving-hand emblem as the brand source. The customer storefront follows the warm ivory, burgundy and gold reference; do not introduce unrelated teal or dark-purple gradients.
- The mirrored assets in `../public/` are compatibility copies only; keep them byte-identical when the brand artwork changes.


This directory contains the native React 19 + TypeScript + Vite customer storefront.

## Implemented
- Native catalog, category filtering and Arabic search.
- Product size selection, cart quantities and estimated totals.
- Checkout using the existing `city-food-api` `orders` route.
- Delivery-area lookup, order receipt, tracking, and customer response to pending modifications.
- OpenStreetMap / Leaflet address pin selection and geolocation.
- PWA manifest, service-worker registration, and install affordance.

## Existing backend
Use Supabase project `lckumqvlxnvbatigoxww`. No second project is required.

Environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (publishable/anon key only)
- Optional `VITE_CITY_FOOD_API_URL` (defaults to the existing Edge Function URL)

Never expose the service-role key in browser code.

## Development
```bash
cp .env.example .env.local
npm install
npm run dev
npm run typecheck
npm run build
```

## Not yet migrated / release blockers
- Admin UI is intentionally not exposed in this React app yet. Source inspection found the current Edge Function returns `permissions: "open"` from `admin/bootstrap`, and admin routes use the service-role key without verifying an authenticated admin identity. This is a critical authorization gap. Before building or exposing admin screens, the Edge Function must enforce Supabase JWT verification and membership in `city_food_admins`; the table currently has no admin records.
- Web Push subscription registration, VAPID key management and server-side push delivery are not implemented. A service-worker push event handler alone does not constitute working push notifications.
- Full browser/device acceptance tests and live checkout tests have not been run. A live checkout creates a real order.
- Production Vercel still points to the legacy app. Do not change its root directory until all customer flows, admin security, PWA and acceptance tests pass.
- Lovable workspace import/creation is a separate authenticated action and has not been performed here.

## Security and data constraints
- Existing server-side price validation and order creation remain authoritative.
- No Supabase schema or production data changes were made by this frontend migration.
- Do not log tracking tokens, customer phone numbers, addresses or other order details.
