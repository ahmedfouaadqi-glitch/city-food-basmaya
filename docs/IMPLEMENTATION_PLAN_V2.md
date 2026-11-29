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


## 10. Execution update — 2026-11-29

The user directed that development continue without Supabase. Therefore:
- Supabase restoration, inspection, schema work, RLS changes and database writes are excluded from this execution track.
- No Supabase project is used as a dependency for the modules below.
- Backend-dependent features remain contract stubs or blocked; do not fake successful persistence or order placement.

### Completed in the working branch
- `src/app/api.js`: isolated transport with HTTPS validation, path/method validation, async token retrieval, abort support, structured HTTP/network errors.
- `src/app/api.test.js`: transport regression tests.
- `src/app/cart-domain.js`: deterministic option-aware cart line identity and integer-IQD display calculations.
- `src/app/cart-domain.test.js`: cart-domain regression tests.
- `src/app/address-domain.js`: Basma City address normalization and validation.
- `src/app/address-domain.test.js`: address validation regression tests.
- `src/public/sw.js`: versioned public-shell caching; excludes API/function paths and requests carrying Authorization; safer push-click URL handling.
- `.github/workflows/city-food-quality.yml`: Node test and Vite build workflow.

### Current evidence limitations
- The main app entry still loads the preserved minified bundle from `/assets/index-3pBSppkn.js`.
- New domain modules are isolated and tested by source-level test files but are not yet wired into the live UI.
- The workflow has been committed, but no run/status result is visible yet; CI is not claimed to pass.
- No live menu, order, staff role, delivery fee, or address-coverage contract has been verified.
- No live checkout, admin operation, or customer notification can be represented as implemented until a verified backend exists.

### Next source-only sequence
1. Inspect the actual static bundle and public assets; recover only behavior evidenced in the code.
2. Introduce a dependency-injected runtime configuration boundary without embedding secrets.
3. Integrate cart-domain and address-domain into the storefront only after identifying the current UI event/state contract.
4. Add a local-only preview mode with clearly labeled demo data only if it cannot be confused with real orders.
5. Extract customer-facing order-history and admin UI as non-operational views until a backend is available.
6. Add browser regression tests and run CI before considering a preview deployment.

Do not change the brand name **ستي فود**, the existing palette, or the preserved production bundle while this compatibility work is incomplete.


## 11. Continued source-only implementation

Additional isolated modules committed after the previous update:
- `src/app/menu-domain.js` and tests: menu record normalization, mandatory availability flag, integer IQD price validation, HTTPS image URL validation, Arabic text/category/availability filtering.
- `src/app/order-domain.js` and tests: explicit order transition graph, role preconditions for UI/domain validation, mandatory reason for rejection/cancellation, transition metadata.
- `src/app/order-status.js` and tests: Arabic customer-facing status labels and progress mapping.
- `src/app/address-domain.js`: whitespace normalization handles spaces, tabs and newlines.

Important security boundary: order-domain role checks are a client-side/domain guard only. They do not authenticate staff. The actual backend must independently authorize every transition. No status change is persisted by these pure functions.

Compatibility boundary remains unchanged:
- `src/main.js` continues loading the existing deployed JS/CSS bundles.
- No changes to the current manifest, HTML entry, route rewrite, package dependencies or existing storefront UI.
- Supabase is not accessed or changed.
- No real customer orders are submitted or stored by the new domain modules.

Verification remains pending until GitHub Actions reports a completed run. A commit or a test file is not evidence that tests passed.


## 12. Contract-alignment update — 2026-11-29

The preserved bundle was inspected directly. Its observed API calls, checkout payload keys, status values, browser storage usage, and admin page routes are documented in `docs/LEGACY_FRONTEND_CONTRACT.md`.

Additional modules committed:
- `src/app/checkout-domain.js` and tests: validates the exact existing checkout payload keys (`customerName`, `customerPhone`, `address.buildingLetter`, `address.buildingNumber`, `address.apartmentNumber`, `note`, `items[{productId,quantity,size}]`). This is client-side validation only.
- `src/app/order-domain.js` and tests: updated to the observed status vocabulary (`pending`, `confirmed`, `modified`, `preparing`, `out_for_delivery`, `delivered`, `rejected`, `cancelled`).
- `src/app/order-status.js` and tests: Arabic labels and progress mapping aligned with the observed status values.
- `docs/LEGACY_FRONTEND_CONTRACT.md`: records literal frontend API call sites and observed payload shapes while explicitly marking backend behavior unverified.

The original UI bundle is still preserved and loaded. These domain modules are not yet integrated into its event handlers. No Supabase access or modification occurred. GitHub Actions has no visible run or status for the current PR head, so no test/build pass is claimed.


## 13. Legacy menu adapter layer — 2026-11-29

Added:
- `src/app/legacy-adapters.js`: translates the observed `categories` and `products` row shapes into the normalized menu domain without changing the original response contract.
- `src/app/legacy-adapters.test.js`: tests category/product mapping, large-price preservation, inactive category state and invalid source records.

Observed mappings:
- Category: `id`, `slug`, `name_ar`, `is_active`, `sort_order`.
- Product: `id`, `category_id`, `name_ar`, `description_ar`, `price_iqd`, `large_price_iqd`, `is_available`, `image_path`, joined `categories.slug`, `sort_order`.

This is a tested-by-source test module, not a claimed executed test result. The storefront remains on the preserved bundle; adapters are not wired into the live page yet. No backend, Supabase, deployment or production data was touched.


## 14. Storefront menu view-model

Added:
- `src/app/menu-view-model.js`: composes the observed legacy category/product records using the adapters, excludes inactive categories and products without an active category, applies deterministic ordering, supports Arabic search/category filtering, and groups products for section rendering.
- `src/app/menu-view-model.test.js`: covers active-category filtering, orphan product exclusion, stable sorting, Arabic search and grouping.

This module is a presentation-data layer only. It does not fetch records, render UI, write storage, or submit orders. It is ready to be integrated when the existing storefront event/state contract is extracted. Existing `main.js`, CSS/JS deployment bundles, HTML, manifest and routes remain unchanged. Supabase remains untouched. CI has not yet provided a completed test/build result.


## 15. Admin order queue view-model

Added:
- `src/app/admin-orders-view.js`: pure selectors for the admin order queue, Arabic/customer/order-number search, status filtering, summary counts and the target status options observed in the existing admin selector.
- `src/app/admin-orders-view.test.js`: covers filtering, search, summary counts, malformed inputs and exclusion of `pending`/`modified` from staff target-state options.

The module is presentation logic only. It does not fetch or mutate orders and does not authorize staff. The live admin screen continues to be served by the preserved legacy bundle. No Supabase, backend, deployment or production data changes occurred.


## 16. Cart state and persistence adapter

Added:
- `src/app/cart-state.js`: immutable add/update/remove operations, stable line keys, item count and IQD summary composition, plus an injected versioned storage adapter.
- `src/app/cart-state.test.js`: covers merge behavior, option separation, quantity changes, removal, totals, persistence and malformed stored data.

The storage adapter accepts a storage implementation and key from the caller; it does not access browser globals or assume localStorage. It stores cart contents only, not customer identity, phone, tracking tokens or order credentials.

## 17. Admin catalogue selectors

Added:
- `src/app/admin-catalog-view.js`: product/category search, availability and active-state filters, and catalogue summary counts using the observed legacy field names.
- `src/app/admin-catalog-view.test.js`: covers filters, Arabic search, summary counts and invalid input.

## 18. Customer order tracking view-model

Added:
- `src/app/order-tracking-view.js`: maps a normalized tracking result to Arabic status/progress presentation and validates order number/tracking token input before the caller submits a tracking request.
- `src/app/order-tracking-view.test.js`: covers active progress, modification-awaiting-customer, terminal states and input validation.

Evidence boundary: the precise `track` endpoint response schema was not verified from server code. The tracking view-model therefore accepts normalized input and does not claim to deserialize the live response. No API request was sent and no order was accessed.

All additions remain isolated source modules; no live UI wiring, backend changes, Supabase access, production deployment or data writes occurred. CI execution is still unconfirmed.


## 13. Public trial decision and live execution — 2026-11-29

The owner has explicitly selected a fully open public trial for the entire CITY FOOD product. This decision supersedes the earlier staff-login gate for the trial environment only.

### Public trial behavior
- Storefront, menu, checkout, tracking, admin dashboard, order queue, catalog CRUD, settings and notification controls are publicly reachable without a login gate.
- The trial database must contain synthetic/demo data only. No real customer records, production orders, or live payment credentials are to be entered.
- Supabase service-role credentials remain server-side and must never be embedded in the browser bundle.
- The open trial is not a production-safe restaurant deployment. Do not promote a production alias or accept real payments under this mode.

### Verified implementation on 2026-11-29
- Frontend admin bootstrap no longer redirects unauthenticated visitors to the login screen.
- Edge Function `city-food-api` is ACTIVE at version 3 with `verify_jwt=false`.
- Admin order update accepts the frontend's `orderId` and `note` payload names.
- Customer modification response validates the order tracking token and records approval/rejection.
- Admin settings returns the array shape consumed by the legacy bundle.
- Notification preference changes persist to `city_food_settings.notification_preferences`; read-state updates persist to `city_food_notifications`.
- Supabase demo seed currently contains 3 categories, 4 synthetic products and 1 demo delivery area; order count is 0.
- The trial-mode setting is enabled and marked synthetic-data-only.

### Remaining implementation and verification
1. Wire delivery-area selection into checkout; enforce zone fee and minimum order server-side.
2. Complete catalog deletion/availability workflows and test image upload.
3. Verify every admin screen and all public API response contracts against the deployed bundle.
4. Run actual checkout → tracking → admin status transition → customer tracking regression using synthetic test identities.
5. Verify modification proposal approval and rejection end-to-end.
6. Complete notification event generation and test settings/read-state behavior.
7. Run the CI workflow on this branch and fix all failures.
8. Verify Vercel Preview from the exact latest branch commit.
9. Keep all trial features open; do not reintroduce login gating. Protect only infrastructure secrets and prevent accidental use of real customer/payment data.

### Current release rule
The user authorizes an open trial, not a production release. Merge to main and production promotion remain separate release actions after evidence-based tests; the trial preview can remain public and open.


## 14. Live trial expansion — 2026-11-29

### Additional implementation completed
- Storefront and admin now display a visible public-trial warning. The storefront no longer presents the placeholder support phone as an operational contact.
- Checkout loads active delivery areas from the public `delivery-areas` endpoint and requires the visitor to choose one.
- The order API validates that the selected delivery area is active, calculates its delivery fee and enforces its minimum basket on the server.
- The created order is associated with the selected delivery-area record.
- Supabase Storage bucket `city-food-assets` remains public-read with its 5 MB image MIME constraints. Anonymous trial users now have upload/update/delete access only inside `products/` in this dedicated trial bucket.
- Latest Edge Function is ACTIVE v4.
- Latest source commit `04ce9d8d10d166893f8e27e8cc304b4b38b9ddd1` passed GitHub Actions run #93 (unit tests and Vite build) and Vercel Preview was READY.

### Remaining validation priorities
- Browser-test the new delivery-area selector and verify server rejection below the selected area's minimum.
- Exercise anonymous image upload, update and delete from the public admin interface.
- Exercise a synthetic order through tracking, admin status changes and customer view.
- Exercise modification proposal, approval and rejection against the deployed API.
- Verify notification preferences and read-state from the public admin interface.
- Add delivery-area CRUD to the admin UI; the area is currently seeded in Supabase and consumed by checkout.
- Add a safe trial reset workflow for synthetic orders and uploaded assets.
- Run mobile PWA install/offline/update checks.

### Trial-mode access policy
All product features remain publicly reachable in the trial environment. This includes the admin workspace and trial Storage product-image management. Public access is deliberately scoped to the CITY FOOD trial project and its `city-food-assets/products/` object path. Do not expose service-role credentials or connect this trial to real customer/payment data.
