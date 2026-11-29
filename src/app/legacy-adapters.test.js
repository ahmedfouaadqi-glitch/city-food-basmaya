import test from "node:test";
import assert from "node:assert/strict";
import { adaptLegacyCategory, adaptLegacyProduct } from "./legacy-adapters.js";
test("adapts the category record shape used by the original storefront", () => {
  assert.deepEqual(adaptLegacyCategory({ id: "c1", slug: "pizza", name_ar: "بيتزا", is_active: true, sort_order: 2 }), { id: "c1", slug: "pizza", name: "بيتزا", active: true, sortOrder: 2 });
});
test("adapts the product record shape and keeps large price separate", () => {
  assert.deepEqual(adaptLegacyProduct({ id: "p1", category_id: "c1", name_ar: "بيتزا", description_ar: "جبن", price_iqd: 7500, large_price_iqd: 10000, is_available: true, image_path: "https://cdn.example.test/p.jpg", categories: { slug: "pizza" }, sort_order: 1 }), { id: "p1", categoryId: "c1", name: "بيتزا", description: "جبن", price: 7500, available: true, imageUrl: "https://cdn.example.test/p.jpg", categorySlug: "pizza", largePrice: 10000, sortOrder: 1 });
});
test("does not invent a category id or accept invalid legacy prices", () => {
  assert.throws(() => adaptLegacyProduct({ id: "p1", name_ar: "بيتزا", price_iqd: 7500, is_available: true }));
  assert.throws(() => adaptLegacyProduct({ id: "p1", category_id: "c1", name_ar: "بيتزا", price_iqd: 7500, large_price_iqd: 100.5, is_available: true }));
});
test("rejects inactive categories as data but preserves their status", () => {
  assert.equal(adaptLegacyCategory({ id: "c1", slug: "pizza", name_ar: "بيتزا", is_active: false }).active, false);
});
