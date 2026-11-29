import test from "node:test";
import assert from "node:assert/strict";
import { getOrderStatusLabel, getOrderProgress } from "./order-status.js";
test("uses exact Arabic labels for statuses found in the existing app", () => {
  assert.equal(getOrderStatusLabel("pending"), "طلب جديد");
  assert.equal(getOrderStatusLabel("confirmed"), "تم قبول الطلب");
  assert.equal(getOrderStatusLabel("modified"), "بانتظار موافقتك");
  assert.equal(getOrderStatusLabel("delivered"), "تم التسليم");
  assert.equal(getOrderStatusLabel("unknown"), "حالة غير معروفة");
});
test("represents modified orders as awaiting customer approval", () => {
  assert.equal(getOrderProgress("modified").awaitingCustomer, true);
  assert.equal(getOrderProgress("modified").terminal, false);
});
test("marks rejected and cancelled as terminal states", () => {
  assert.equal(getOrderProgress("rejected").terminal, true);
  assert.equal(getOrderProgress("cancelled").index, -1);
  assert.equal(getOrderProgress("out_for_delivery").index, 3);
});
