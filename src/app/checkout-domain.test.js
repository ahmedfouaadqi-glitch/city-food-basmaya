import test from "node:test";
import assert from "node:assert/strict";
import { buildCheckoutPayload } from "./checkout-domain.js";
const valid = () => ({ customerName: "أحمد", customerPhone: "07700000000", address: { buildingLetter: "A", buildingNumber: "12", apartmentNumber: "3" }, note: "اتصل عند الوصول", items: [{ productId: "p1", quantity: 2, size: "regular" }] });
test("creates the existing CITY FOOD checkout request shape", () => {
  assert.deepEqual(buildCheckoutPayload(valid()), { customerName: "أحمد", customerPhone: "07700000000", address: { buildingLetter: "A", buildingNumber: "12", apartmentNumber: "3" }, note: "اتصل عند الوصول", items: [{ productId: "p1", quantity: 2, size: "regular" }] });
});
test("rejects empty cart and invalid product quantity or size", () => {
  assert.throws(() => buildCheckoutPayload({ ...valid(), items: [] }));
  assert.throws(() => buildCheckoutPayload({ ...valid(), items: [{ productId: "p1", quantity: 0, size: "regular" }] }));
  assert.throws(() => buildCheckoutPayload({ ...valid(), items: [{ productId: "p1", quantity: 1, size: "xl" }] }));
});
test("requires the existing Basma City checkout address fields", () => {
  assert.throws(() => buildCheckoutPayload({ ...valid(), address: { buildingNumber: "12", apartmentNumber: "3" } }));
});
test("trims user text and bounds customer notes", () => {
  const payload = buildCheckoutPayload({ ...valid(), customerName: "  أحمد  ", note: "x".repeat(600) });
  assert.equal(payload.customerName, "أحمد");
  assert.equal(payload.note.length, 500);
});
