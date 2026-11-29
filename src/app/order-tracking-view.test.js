import test from "node:test";
import assert from "node:assert/strict";
import { buildOrderTrackingView, buildTrackingRequest } from "./order-tracking-view.js";
test("builds Arabic tracking progress from normalized order data", () => {
 const view = buildOrderTrackingView({ order_number: "CF-1001", status: "preparing", items: [{ name: "بيتزا" }], created_at: "2026-11-29T10:00:00Z" });
 assert.equal(view.statusLabel, "قيد التحضير");
 assert.equal(view.progress[0].complete, true);
 assert.equal(view.progress[2].current, true);
 assert.equal(view.awaitingCustomer, false);
 assert.equal(view.items.length, 1);
});
test("shows modification approval as a customer action state", () => {
 const view = buildOrderTrackingView({ status: "modified" });
 assert.equal(view.awaitingCustomer, true);
 assert.equal(view.terminal, false);
});
test("keeps terminal statuses out of the active progress path", () => {
 assert.equal(buildOrderTrackingView({ status: "cancelled" }).terminal, true);
});
test("validates tracking credentials and returns a body object", () => {
 assert.deepEqual(buildTrackingRequest(" CF-1001 ", " token "), { orderNumber: "CF-1001", trackingToken: "token" });
 assert.throws(() => buildTrackingRequest("", "token"));
 assert.throws(() => buildTrackingRequest("CF-1001", ""));
});
test("rejects unknown or missing status data", () => {
 assert.throws(() => buildOrderTrackingView({}));
 assert.throws(() => buildOrderTrackingView(null));
});
