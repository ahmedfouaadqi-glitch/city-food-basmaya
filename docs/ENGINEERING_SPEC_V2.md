# CITY FOOD — Engineering Specification v2.0

**Product name (fixed):** ستي فود  
**Repository:** ahmedfouaadqi-glitch/city-food-basmaya  
**Baseline:** main branch snapshot inspected 2026-11-29  
**Status:** Working specification; implementation is staged and evidence-gated.

## 1. Product boundary

CITY FOOD is an independent ordering PWA for the CITY FOOD restaurant serving Basma City. The customer-facing Arabic brand remains **ستي فود** everywhere: page title, visible brand, manifest name, notifications, admin shell and customer messages. "CITY FOOD" may remain as a secondary Latin identifier where already present. Do not rename the restaurant or repurpose this repository for another product.

The app has three distinct surfaces:
- Public storefront: `/`
- Administration: `/admin`
- Order operations: `/admin/orders`

Admin surfaces must require an authenticated, authorized staff session. Hiding links is not authorization. Customer and staff data must not be exposed through public queries.

## 2. Evidence classification

### Verified in repository snapshot
- Arabic document metadata and RTL direction in `src/index.html`.
- Page title and description use ستي فود.
- PWA manifest declares ستي فود, Arabic, RTL, standalone display.
- Service worker caches the public shell and handles push notification display/click.
- Existing frontend bootstraps Supabase JS v2 from CDN and loads a preserved, minified application bundle from `/assets/*`.
- Existing brand palette in CSS: wine, red, black, white/cream; IBM Plex Sans Arabic.
- Existing Vercel rewrite sends extensionless paths to the SPA entry.
- Prior repository PR #2 describes an Edge Function endpoint contract at `/functions/v1/city-food-api`, including `apikey`, optional bearer token, JSON payload, and backend error text. This is documented in that PR, but must be checked against the deployed function before relying on it.

### Previously agreed product requirements (user decisions)
- Keep restaurant name exactly **ستي فود**.
- Linear-inspired visual language, Arabic RTL, mobile-first and installable PWA.
- Brand colors remain wine/red/black/white and the chef-hat/C/fork logo direction.
- Basma City address structure: building/house identifier, apartment, block/square and saved customer addresses.
- Separate public storefront, admin management and order-management experiences.
- Staff can accept/reject orders; customer approval is required for material order changes.
- Event-based notifications must be configurable (enabled/disabled).
- Menu supports product images.
- Independent CITY FOOD Supabase project; do not connect this app to MAAROOF AI.
- Low-cost/free-first implementation; preserve existing deployment and working assets.

## 3. Functional requirements

### 3.1 Storefront
- Render categories, products, images, prices, availability and promotional banners from the authoritative data source.
- Search/filter categories without losing cart state.
- Product cards expose clear name, price, image and availability.
- Product detail supports quantity and configured options.
- Empty, loading, offline and error states are explicit and accessible.
- Do not hardcode menu quantities or claim a catalog count until verified against the database.

### 3.2 Cart and pricing
- Cart line identity must include product plus selected option values; distinct configurations must not collapse into one line.
- Persist cart locally for continuity, but revalidate prices, product availability and promotion eligibility on the server before order creation.
- Calculate subtotal, discounts, delivery fees and grand total server-side using integer minor units (IQD integer amounts).
- Never trust client-supplied totals, discount amounts, staff role, order status or delivery fee.
- Clearly show minimum basket / delivery conditions only when returned by server configuration.

### 3.3 Customer identity and addresses
- Support the currently configured authentication method; do not invent OTP or password flows without confirming backend support.
- Store multiple customer addresses with label, building/house, apartment, block/square, delivery notes and optional coordinates.
- Validate delivery coverage server-side. A map pin does not establish service eligibility.
- Protect phone numbers, saved addresses and order history with row-level ownership checks.

### 3.4 Order lifecycle
Canonical proposed lifecycle (confirm with current Edge Function and database before migration):
`draft → placed → accepted | rejected → preparing → ready → out_for_delivery → delivered`
Cancellation is a separate transition with actor, reason and timestamp. Do not permit arbitrary status jumps.
- Customer submits order with an idempotency key.
- Server validates products/options, stock/availability, address coverage, pricing and delivery fee in one transaction.
- Staff acceptance/rejection records actor and reason.
- A material staff-side change (items, quantities, address, fee or total) creates a pending customer-approval revision; original order remains auditable.
- Every transition writes an immutable order-status event.
- Payment status is separate from fulfilment status. Do not display "paid" without payment-provider evidence.

### 3.5 Administration
- `/admin`: overview, menu/catalogue management, banners, service settings, delivery zones and notification preferences.
- `/admin/orders`: live queue, filters, order detail, accept/reject, permitted status transitions, and customer-approval workflow.
- Enforce roles server-side (at minimum owner/admin and operator); exact role list must match current auth schema.
- Record sensitive admin actions in audit log.
- Do not expose service-role keys or privileged credentials to browser code.

### 3.6 Notifications
- Use server-triggered events for order placed, accepted/rejected, approval required, status changed and delivery updates.
- Respect per-event settings and user permission/subscription.
- Push delivery is best-effort; in-app order status remains the source of truth.
- Handle expired subscriptions and unsubscribe cleanly.

### 3.7 PWA
- Keep manifest identity and Arabic RTL.
- Provide install guidance only when installation is available.
- Cache the application shell and safe static assets. Never cache authenticated API responses, customer addresses, order payloads or admin data in a shared cache.
- Version caches and clean old versions; provide update handling.
- Offline mode must not imply that an order was submitted. Queueing orders offline is out of scope until a safe server reconciliation design exists.

## 4. Data model target (proposed, not a claim about current database)

| Entity | Purpose |
|---|---|
| categories | Menu grouping, sort order, visibility |
| products | Name, description, price, image, availability |
| product_options / option_groups | Valid choices and price deltas |
| customers / profiles | Customer identity and role linkage |
| customer_addresses | Saved Basma City delivery addresses |
| delivery_zones / delivery_rules | Coverage, fee and minimum basket |
| promotions | Server-validated discount rules |
| orders | Immutable commercial snapshot and current fulfilment status |
| order_items / order_item_options | Purchased item snapshots |
| order_status_events | Append-only transition history |
| order_revisions | Proposed changes requiring customer approval |
| notification_preferences | Per-event enablement |
| push_subscriptions | Browser push endpoints and keys |
| audit_logs | Staff/admin sensitive actions |
| store_settings | Hours, ordering availability and operational settings |

Before creating or altering tables, inspect the actual Supabase project schema, RLS policies, Edge Functions and current data. Never apply this target schema blindly to production.

## 5. API contract target (verify against deployed function)

The repository PR #2 records the base function:
`/functions/v1/city-food-api`

Candidate resource operations:
- `GET /health`
- `GET /menu`
- `GET /store-settings`
- `GET /customer/orders`
- `POST /customer/orders`
- `POST /customer/orders/:id/cancel`
- `GET /admin/orders`
- `POST /admin/orders/:id/accept`
- `POST /admin/orders/:id/reject`
- `POST /admin/orders/:id/status`
- `POST /admin/orders/:id/revisions`
- `POST /customer/orders/:id/revisions/:revisionId/approve`
- `POST /customer/orders/:id/revisions/:revisionId/reject`

These are target routes, not verified live endpoints. Discover actual handlers before changing frontend calls.

## 6. Security and privacy
- RLS enabled for customer-owned and staff-restricted records.
- Public read access limited to intentionally public menu/settings.
- No anonymous write access to orders, pricing, staff actions or notification subscriptions without server validation and abuse controls.
- Validate all input at the server boundary.
- Use idempotency for order creation and safe retries.
- Rate-limit authentication, order creation and public endpoints.
- Keep secrets in server-side environment variables.
- Audit privileged operations; avoid logging tokens, full addresses or payment secrets.
- Test cross-customer and non-staff access denial.

## 7. Architecture direction
Preserve the current Vite application entry and deployed visual assets while incrementally replacing the monolithic bundle with maintainable modules. Do not rewrite the storefront wholesale before cataloguing existing UI behavior.
- Frontend: Vite + vanilla JS currently evidenced; no framework migration assumed.
- Backend: existing Supabase project and existing Edge Function, subject to inspection.
- Static hosting: current Vercel configuration; no deployment change without approval.
- Shared modules: API transport, auth/session, cart/pricing display, address form, order tracking, admin/order screens.
- Tests: Node test runner for isolated modules; browser-level tests for real workflows when a runnable environment is available.

## 8. Acceptance criteria
1. Brand is consistently ستي فود; no accidental restaurant rename.
2. Public menu renders authoritative data and unavailable products cannot be ordered.
3. Cart option identity and quantities are correct.
4. Server recomputes all commercial values.
5. Customer can place an order once despite retry/double click.
6. Customer sees only their own orders and addresses.
7. Unauthorized users cannot access admin APIs by direct request.
8. Staff actions follow valid state transitions and are audited.
9. Material order revisions require explicit customer approval.
10. Notification preferences are respected and push failure does not corrupt order state.
11. PWA offline state is truthful; private responses are not cached.
12. Production build and automated tests pass; critical storefront and admin flows pass browser tests.
13. Existing production alias and database remain unchanged until explicitly approved.

## 9. Open evidence gaps
- Actual Supabase project reference and schema/RLS.
- Current Edge Function source, routes and deployed version.
- Existing authentication/session contract and staff roles.
- Actual menu/product/options source and current images.
- Delivery zone, fee and minimum basket rules.
- Payment method and payment-state semantics.
- Current order status values and transition constraints.
- Existing admin route implementation and authorization.
- Push subscription persistence and event trigger implementation.
- Vercel production alias and deployment state.

Each gap must be closed by inspecting the real system or explicitly marked as an approved product decision. Do not fabricate values or endpoints.


## 10. Approved public-trial override — 2026-11-29

The owner explicitly requires the whole CITY FOOD project to be publicly open for trial. For the trial deployment, the previous authenticated staff-session requirement for `/admin` and `/admin/orders` is intentionally disabled. Public visitors may explore the storefront, checkout, tracking, dashboard, order queue, catalog management, settings and notification controls.

This is an explicit trial-only product decision, not an accidental security omission. The trial database must contain synthetic data only. Service-role keys and other infrastructure secrets remain server-side and are never exposed to the browser. The trial is not to be represented as production-safe or used for real customer orders/payments.

Trial acceptance requires all public workflows to be reachable without a login gate, and all public operations to work against the isolated trial data set. No feature should be hidden or disabled merely because it is a trial.
