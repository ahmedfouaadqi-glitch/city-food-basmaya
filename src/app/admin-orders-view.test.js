import test from "node:test";
import assert from "node:assert/strict";
import { getAdminTargetStatuses, selectAdminOrders, summarizeAdminOrders } from "./admin-orders-view.js";
const orders = [
  { id: "1", order_number: "CF-1001", customer_name: "أحمد", customer_phone: "07700000001", status: "pending" },
  { id: "2", order_number: "CF-1002", customer_name: "محمد", customer_phone: "07700000002", status: "preparing" },
  { id: "3", order_number: "CF-1003", customer_name: "علي", customer_phone: "07700000003", status: "delivered" },
  { id: "4", order_number: "CF-1004", customer_name: "سارة", customer_phone: "07700000004", status: "modified" },
];
test("admin target states exclude pending and modified as in the original selector", () => {
  const targets = getAdminTargetStatuses().map((item) => item.value);
  assert.equal(targets.includes("pending"), false);
  assert.equal(targets.includes("modified"), false);
  assert.equal(targets.includes("preparing"), true);
});
test("filters orders by status and Arabic/customer query", () => {
  assert.deepEqual(selectAdminOrders(orders, { status: "preparing" }).map((item) => item.id), ["2"]);
  assert.deepEqual(selectAdminOrders(orders, { query: "سارة" }).map((item) => item.id), ["4"]);
  assert.deepEqual(selectAdminOrders(orders, { query: "CF-1001" }).map((item) => item.id), ["1"]);
});
test("summarizes only known status values without mutating orders", () => {
  const summary = summarizeAdminOrders([...orders, { id: "5", status: "unexpected" }]);
  assert.equal(summary.total, 5);
  assert.equal(summary.counts.pending, 1);
  assert.equal(summary.counts.preparing, 1);
  assert.equal(summary.counts.delivered, 1);
  assert.equal(summary.counts.modified, 1);
  assert.equal(orders.length, 4);
});
test("rejects malformed collection input", () => {
  assert.throws(() => selectAdminOrders(null));
  assert.throws(() => summarizeAdminOrders({}));
});
