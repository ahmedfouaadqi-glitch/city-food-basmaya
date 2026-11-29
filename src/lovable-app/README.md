# MAT3AMKOM — Lovable-compatible React migration

This directory is an isolated React 19 + TypeScript + Vite entry point. It is intended to be imported into Lovable with this directory selected as the project root.

## Current runtime (important)

The current React entry point is a **compatibility shell**, not a completed React rewrite:
- React mounts the application host element.
- The shell loads Leaflet, the Supabase browser SDK, and the existing MAT3AMKOM browser bundle from `public/legacy/`.
- The legacy bundle still owns the storefront, cart, checkout, tracking, admin screens, map interactions, and existing API calls.
- The copied legacy JavaScript and CSS are retained to avoid silently dropping existing behavior during the migration.

The React catalog helper in `src/lib/supabase.ts` is groundwork for the later native React catalog; it is not currently the data path used by the compatibility shell.

## Existing backend — preserve it

Use the existing Supabase project `lckumqvlxnvbatigoxww`. Do not create another project, reset the database, or apply schema migrations as part of this frontend migration.

Configure these variables in Lovable Project Settings → Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (publishable/anon key only)

Never expose the service-role key in browser code or frontend environment variables.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Validation

```bash
npm run typecheck
npm run build
```

These checks validate the React/Vite shell. They do not prove that the legacy application boots successfully in a real browser, that Supabase requests succeed, or that a customer can complete an order.

## Migration sequence

1. Establish a reproducible browser smoke test for the current compatibility shell.
2. Port the public catalog and category navigation into native React components.
3. Port product options, cart state, delivery/address form, and order submission while preserving the existing Edge Function contract.
4. Port customer order tracking and modification approval.
5. Port admin screens and their existing API contracts; do not expose customer PII.
6. Port map selection and address persistence.
7. Implement and verify PWA installation and notification behavior.
8. Run end-to-end acceptance tests against a safe test environment before any production switch.

## Release constraints

- Keep the existing production application and Supabase project intact during migration.
- Do not switch the production Vercel root directory until the complete acceptance suite passes.
- A successful TypeScript/Vite build is not a substitute for browser, backend, security, and order-flow verification.
- Actual creation/connection of a project inside the user's Lovable workspace is a separate authenticated action; this repository folder alone does not prove that such a project exists.
