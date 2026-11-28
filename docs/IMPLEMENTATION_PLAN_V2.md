# CITY FOOD — Implementation Plan v2.0

**Brand lock:** ستي فود.  
**Working branch:** feat/city-food-engineering-v2-2026-11-29  
**Production safety:** no direct main edits, no production DB migrations, no deployment/alias changes without approval.

## Phase 0 — Baseline and evidence (in progress)
- Record repository, branch, commit, build entry, public assets, manifest, service worker and current PRs.
- Inventory actual app bundle behavior and all API calls.
- Inspect Supabase schema, RLS, Edge Function and auth only through authorized connected project access.
- Output: baseline report, API catalogue, schema/RLS map, workflow evidence.

Exit: no unknown production contract is silently assumed.

## Phase 1 — Source recovery and modularization
- Preserve the currently deployed visual bundle.
- Establish testable API transport and configuration boundary.
- Extract UI behavior incrementally: storefront, cart, address, customer orders, admin and order operations.
- Add regression tests before replacing each legacy behavior.
- No broad framework migration.

Exit: app builds; legacy and extracted modules have equivalent behavior for covered flows.

## Phase 2 — Backend contract and security
- Verify actual Edge Function routes and database schema.
- Validate RLS for anonymous, customer A, customer B, operator and admin.
- Implement only missing policies/handlers after review; no schema migration until separately approved.
- Add server-side pricing, delivery and idempotent order creation.

Exit: security tests prove ownership and staff boundaries.

## Phase 3 — Customer ordering
- Menu and product options.
- Cart and server recalculation.
- Basma City address and coverage validation.
- Submit order, confirmation and customer order history.
- Order state timeline.

Exit: end-to-end test from menu to customer-visible order.

## Phase 4 — Administration and fulfilment
- Protected /admin and /admin/orders.
- Queue, detail, accept/reject, permitted status changes.
- Revision proposal and explicit customer approval.
- Audit events.

Exit: complete staff-to-customer lifecycle tested with two customer identities.

## Phase 5 — Notifications and PWA hardening
- Event-driven push and configurable preferences.
- Subscription lifecycle and failure handling.
- Cache only public shell/assets; remove private API caching.
- Install/update/offline behavior.

Exit: push test and offline privacy tests pass.

## Phase 6 — Quality and release candidate
- Unit, integration, browser, accessibility, responsive and security regression tests.
- Build artifact and route smoke tests.
- Verify Vercel preview only; production alias untouched.
- Release notes, rollback plan and outstanding-risk list.

Exit: signed acceptance checklist. Production release requires explicit user approval.

## Execution rules
- Work on this branch and open PRs into main; never force-push or rewrite main.
- One phase at a time; report evidence, files changed, tests, risks and remaining work.
- Do not claim a test ran unless an execution result exists.
- Do not change restaurant name, brand identity, palette or working customer behavior without explicit approval.
- Do not connect CITY FOOD to MAAROOF AI.
- Do not expose Supabase service-role credentials in frontend code.
- Keep data migrations and production deployment separate from source-code changes.
