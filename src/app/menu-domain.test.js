import test from "node:test";
import assert from "node:assert/strict";
import { normalizeMenuProduct, filterMenuProducts } from "./menu-domain.js";
const product = (overrides = {}) => ({ id: "p1", categoryId: "pizza", name: "بيتزا خضار", description: "جبن وخضار", price: 7500, available: true, ...overrides });
test("normalizes a valid menu product without altering the brand or price", () => {
  assert.deepEqual(normalizeMenuProduct(product()), { ...product(), imageUrl: null });
});
test("rejects missing availability and invalid IQD price", () => {
  assert.throws(() => normalizeMenuProduct(product({ available: undefined })));
  assert.throws(() => normalizeMenuProduct(product({ price: 10.5 })));
  assert.throws(() => normalizeMenuProduct(product({ price: -1 })));
});
test("accepts only secure image URLs", () => {
  assert.equal(normalizeMenuProduct(product({ imageUrl: "https://cdn.example.test/p.jpg" })).imageUrl, "https://cdn.example.test/p.jpg");
  assert.throws(() => normalizeMenuProduct(product({ imageUrl: "http://cdn.example.test/p.jpg" })));
});
test("filters by category, Arabic text and availability", () => {
  const items = [product(), product({ id: "p2", name: "برغر", categoryId: "sandwich", available: false })];
  assert.equal(filterMenuProducts(items, { categoryId: "pizza" }).length, 1);
  assert.equal(filterMenuProducts(items, { query: "برغر" }).length, 1);
  assert.equal(filterMenuProducts(items, { availableOnly: true }).length, 1);
});
