import test from "node:test";
import assert from "node:assert/strict";
import { canTransitionOrder, transitionOrder, isTerminalOrderStatus } from "./order-domain.js";
test("uses status values observed in the existing CITY FOOD frontend", () => {
  assert.equal(canTransitionOrder("pending", "confirmed"), true);
  assert.equal(canTransitionOrder("pending", "preparing"), false);
  assert.equal(canTransitionOrder("out_for_delivery", "delivered"), true);
  assert.equal(canTransitionOrder("delivered", "preparing"), false);
});
test("requires staff role for fulfilment transitions", () => {
  assert.throws(() => transitionOrder({ id: "o1", status: "pending" }, "confirmed", { actorRole: "customer" }), /صلاحية موظف/);
  assert.equal(transitionOrder({ id: "o1", status: "pending" }, "confirmed", { actorRole: "operator" }).status, "confirmed");
});
test("requires a reason for rejection and cancellation", () => {
  assert.throws(() => transitionOrder({ id: "o1", status: "pending" }, "rejected", { actorRole: "admin" }), /السبب/);
  assert.equal(transitionOrder({ id: "o1", status: "pending" }, "rejected", { actorRole: "admin", reason: "غير متاح" }).status, "rejected");
});
test("allows customer cancellation before dispatch only", () => {
  assert.equal(transitionOrder({ id: "o1", status: "pending" }, "cancelled", { actorRole: "customer", reason: "تغيير الرأي" }).status, "cancelled");
  assert.throws(() => transitionOrder({ id: "o1", status: "out_for_delivery" }, "cancelled", { actorRole: "customer", reason: "متأخر" }));
});
test("records transition metadata and identifies terminal states", () => {
  const result = transitionOrder({ id: "o1", status: "confirmed" }, "preparing", { actorRole: "operator" });
  assert.deepEqual(result.lastTransition, { from: "confirmed", to: "preparing", reason: "", actorRole: "operator" });
  assert.equal(isTerminalOrderStatus("delivered"), true);
  assert.equal(isTerminalOrderStatus("preparing"), false);
});
