# CITY FOOD — Legacy Frontend Contract Inventory

**Brand:** ستي فود  
**Evidence source:** preserved deployed frontend bundle `src/public/assets/index-3pBSppkn.js`  
**Inspection date:** 2026-11-29  
**Scope:** Static source inspection only. This document does not claim that backend handlers, database schema, or live responses were inspected.

## 1. Runtime facts observed

- The bundle initializes a Supabase browser client using a project URL and publishable key embedded in the bundle.
- It calls the Edge Function base path `/functions/v1/city-food-api`.
- API requests include `apikey`; if a session access token exists, they include `Authorization: Bearer ...`.
- The frontend API helper defaults to POST, serializes truthy payloads as JSON, parses JSON responses, and throws a generic error when the response is not successful.
- The storefront reads active categories and available products directly from tables named `categories` and `products`.
- The bundle uses browser local storage for customer order tracking tokens and remembered address fields.
- Admin login uses email/password auth; successful login calls `admin/bootstrap` before loading the admin shell.
- Product images are uploaded to a storage bucket named `city-food-assets` under `products/...`.

## 2. Observed Edge Function route calls

The following paths are literal frontend call sites. HTTP methods are taken from explicit method arguments where present; otherwise the helper's default is POST.

| Path | Method | Frontend use |
|---|---|---|
| `orders` | POST | Customer checkout |
| `track` | POST | Track order using saved tracking data |
| `respond-modification` | POST | Customer accepts/rejects proposed change |
| `admin/bootstrap` | POST | Admin session/bootstrap check |
| `admin/orders` | GET | Admin order queue |
| `admin/orders` | PATCH | Staff order update and modification proposal |
| `admin/stats` | GET | Dashboard statistics |
| `admin/products` | GET | Product management list |
| `admin/products` | POST/PATCH | Create or update product |
| `admin/categories` | GET | Category management list |
| `admin/categories` | POST/PATCH | Create or update category |
| `admin/settings` | GET | Store settings and notification settings response |
| `admin/settings` | PATCH | Update store settings |
| `admin/notifications` | GET | Admin notifications and event settings |
| `admin/notifications` | PATCH | Update event notification preferences |
| `admin/notification-read` | PATCH | Mark admin notification as read |

**Important:** These are frontend call-site observations, not independently verified server routes. The server may validate, reject, or implement them differently.

## 3. Observed customer checkout payload

The frontend sends an object shaped as:

```json
{
  "customerName": "customer name",
  "customerPhone": "customer phone",
  "address": {
    "buildingLetter": "building letter",
    "buildingNumber": "building number",
    "apartmentNumber": "apartment number"
  },
  "note": "optional note",
  "items": [
    {
      "productId": "product id",
      "quantity": 1,
      "size": "regular"
    }
  ]
}
```

The frontend also locally remembers address fields `name`, `phone`, `letter`, `building`, and `apartment` when the customer selects remember-address.

## 4. Observed order statuses

The frontend bundle maps these values to Arabic labels:
- `pending` — جديد
- `confirmed` — تم القبول
- `modified` — بانتظار موافقتك
- `preparing` — قيد التحضير
- `out_for_delivery` — خرج للتوصيل
- `delivered` — تم التسليم
- `rejected` — مرفوض
- `cancelled` — ملغي

The admin order selector excludes `pending` and `modified` from selectable target states. The customer modification response calls `respond-modification`.

## 5. Existing frontend pages/features observed

- Public storefront and category filtering.
- Product cards with regular/large size options.
- Cart and checkout form.
- Customer order tracking by order number and tracking token.
- Admin login.
- Admin dashboard and order queue.
- Product CRUD interface and image upload.
- Category CRUD interface.
- Store settings.
- Notification preferences and admin notification read action.
- Customer acceptance/rejection of proposed order modification.

## 6. Gaps not resolved by bundle inspection

- Exact request/response schemas enforced by the Edge Function.
- Database constraints, triggers, RLS policies and transaction boundaries.
- Server-side price calculation and delivery-zone eligibility.
- Whether order creation is idempotent.
- Exact staff roles and authorization policy.
- Push notification delivery implementation.
- Whether all routes still exist in the currently deployed backend.
- Actual customer address format requirements beyond the visible checkout fields.

## 7. Engineering decision

Preserve the current frontend bundle and its observed API contract until a replacement is verified. New domain modules must map to the exact observed status values and checkout field names. Never treat frontend role checks, client totals, local storage, or this inventory as backend security or proof of persisted state.
