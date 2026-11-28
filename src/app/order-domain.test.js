import test from "node:test";
import assert from "node:assert/strict";
import { canTransitionOrder, transitionOrder, isTerminalOrderStatus } from "./order-domain.js";
test("accepts only declared order lifecycle transitions", () => {
  assert.equal(canTransitionOrder("placed", "accepted"), true);
  assert.equal(canTransitionOrder("placed", "preparing"), false);
  assert.equal(canTransitionOrder("delivered", "preparing"), false);
});
test("requires staff role for fulfilment transitions", () => {
  assert.throws(() => transitionOrder({ id: "o1", status: "placed" }, "accepted", { actorRole: "customer" }), /صلاحية موظف/);
  assert.equal(transitionOrder({ id: "o1", status: "placed" }, "accepted", { actorRole: "operator" }).status, "accepted");
});
test("requires a reason for rejection and cancellation", () => {
  assert.throws(() => transitionOrder({ id: "o1", status: "placed" }, "rejected", { actorRole: "admin" }), /السبب/);
  assert.equal(transitionOrder({ id: "o1", status: "placed" }, "rejected", { actorRole: "admin", reason: "غير متاح" }).status, "rejected");
});
test("allows customer cancellation only before dispatch", () => {
  assert.equal(transitionOrder({ id: "o1", status: "placed" }, "cancelled", { actorRole: "customer", reason: "تغيير الرأي" }).status, "cancelled");
  assert.throws(() => transitionOrder({ id: "o1", status: "out_for_delivery" }, "cancelled", { actorRole: "customer", reason: "متأخر" }));
});
test("records transition metadata and identifies terminal states", () => {
  const result = transitionOrder({ id: "o1", status: "accepted" }, "preparing", { actorRole: "operator" });
  assert.deepEqual(result.lastTransition, { from: "accepted", to: "preparing", reason: "", actorRole: "operator" });
  assert.equal(isTerminalOrderStatus("delivered"), true);
  assert.equal(isTerminalOrderStatus("preparing"), false);
});
