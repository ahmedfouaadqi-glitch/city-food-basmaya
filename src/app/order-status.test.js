import test from "node:test";
import assert from "node:assert/strict";
import { getOrderStatusLabel, getOrderProgress } from "./order-status.js";
test("provides Arabic labels for supported order states", () => {
  assert.equal(getOrderStatusLabel("preparing"), "قيد التحضير");
  assert.equal(getOrderStatusLabel("delivered"), "تم التسليم");
  assert.equal(getOrderStatusLabel("unrecognized"), "حالة غير معروفة");
});
test("tracks progress and terminal outcomes without inventing a position", () => {
  assert.equal(getOrderProgress("ready").index, 3);
  assert.equal(getOrderProgress("cancelled").terminal, true);
  assert.equal(getOrderProgress("cancelled").index, -1);
});
