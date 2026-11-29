import test from "node:test";
import assert from "node:assert/strict";
import { selectAdminProducts, selectAdminCategories, summarizeCatalog } from "./admin-catalog-view.js";
const products = [
 { id: "p1", category_id: "c1", name_ar: "بيتزا خضار", description_ar: "جبن", is_available: true },
 { id: "p2", category_id: "c2", name_ar: "برغر", description_ar: "لحم", is_available: false },
];
const categories = [
 { id: "c1", slug: "pizza", name_ar: "بيتزا", is_active: true },
 { id: "c2", slug: "burger", name_ar: "برغر", is_active: false },
];
test("filters admin products by category, availability and Arabic search", () => {
 assert.equal(selectAdminProducts(products, { categoryId: "c1" }).length, 1);
 assert.equal(selectAdminProducts(products, { availability: "available" }).length, 1);
 assert.equal(selectAdminProducts(products, { query: "برغر" })[0].id, "p2");
});
test("filters admin categories by active state and Arabic name", () => {
 assert.equal(selectAdminCategories(categories, { active: "active" })[0].id, "c1");
 assert.equal(selectAdminCategories(categories, { query: "برغر" })[0].id, "c2");
});
test("summarizes catalog counts without changing source records", () => {
 assert.deepEqual(summarizeCatalog(products, categories), { products: 2, availableProducts: 1, unavailableProducts: 1, categories: 2, activeCategories: 1 });
});
test("rejects malformed collections", () => {
 assert.throws(() => selectAdminProducts(null));
 assert.throws(() => selectAdminCategories({}));
 assert.throws(() => summarizeCatalog([], null));
});
