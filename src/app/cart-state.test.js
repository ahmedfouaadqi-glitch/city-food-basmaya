import test from "node:test";
import assert from "node:assert/strict";
import { addCartItem, setCartItemQuantity, removeCartItem, getCartView, createCartPersistence } from "./cart-state.js";
const item = (overrides = {}) => ({ productId: "p1", unitPrice: 5000, quantity: 1, options: [], ...overrides });
test("merges identical product configurations without mutating source", () => {
  const original = [item()];
  const next = addCartItem(original, item({ quantity: 2 }));
  assert.equal(next[0].quantity, 3);
  assert.equal(original[0].quantity, 1);
});
test("keeps different options as separate lines", () => {
  const lines = addCartItem([item({ options: [{ id: "cheese" }] })], item({ options: [{ id: "no-cheese" }] }));
  assert.equal(lines.length, 2);
});
test("updates and removes a cart line by stable key", () => {
  const lines = [item(), item({ productId: "p2" })];
  const key = JSON.stringify(["p1", []]);
  assert.equal(setCartItemQuantity(lines, key, 4)[0].quantity, 4);
  assert.equal(removeCartItem(lines, key).length, 1);
  assert.equal(setCartItemQuantity(lines, key, 0).length, 1);
});
test("builds a cart view with count and IQD totals", () => {
  const view = getCartView([item({ quantity: 2 }), item({ productId: "p2", unitPrice: 3000, quantity: 1 })]);
  assert.equal(view.itemCount, 3);
  assert.equal(view.summary.subtotal, 13000);
  assert.equal(view.summary.currency, "IQD");
});
test("persists versioned cart data through injected storage", () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const persistence = createCartPersistence({ storage, key: "city-food-cart" });
  persistence.save([item()]);
  assert.equal(persistence.load()[0].productId, "p1");
  persistence.clear();
  assert.deepEqual(persistence.load(), []);
});
test("fails closed for malformed persisted state", () => {
  const storage = { getItem: () => "{bad", setItem() {}, removeItem() {} };
  assert.deepEqual(createCartPersistence({ storage, key: "cart" }).load(), []);
});
test("rejects invalid quantities and storage configuration", () => {
  assert.throws(() => setCartItemQuantity([item()], JSON.stringify(["p1", []]), 100));
  assert.throws(() => createCartPersistence({ storage: {}, key: "cart" }));
});
