import test from "node:test";
import assert from "node:assert/strict";
import { buildMenuViewModel, selectMenuProducts, groupMenuProductsByCategory } from "./menu-view-model.js";
const categories = [
  { id: "c2", slug: "sandwich", name_ar: "سندويشات", is_active: true, sort_order: 2 },
  { id: "c1", slug: "pizza", name_ar: "بيتزا", is_active: true, sort_order: 1 },
  { id: "c3", slug: "hidden", name_ar: "مخفي", is_active: false, sort_order: 0 },
];
const products = [
  { id: "p2", category_id: "c2", name_ar: "برغر", price_iqd: 5000, is_available: true, sort_order: 0 },
  { id: "p1", category_id: "c1", name_ar: "بيتزا خضار", price_iqd: 7500, is_available: true, sort_order: 0 },
  { id: "p3", category_id: "c3", name_ar: "منتج مخفي", price_iqd: 3000, is_available: true },
  { id: "p4", category_id: "missing", name_ar: "بدون تصنيف", price_iqd: 3000, is_available: true },
];
test("builds active categories and hides products without active categories", () => {
  const menu = buildMenuViewModel({ categories, products });
  assert.deepEqual(menu.categories.map((item) => item.id), ["c1", "c2"]);
  assert.deepEqual(menu.products.map((item) => item.id), ["p1", "p2"]);
});
test("sorts categories and products deterministically", () => {
  const menu = buildMenuViewModel({ categories, products });
  assert.equal(menu.categories[0].name, "بيتزا");
  assert.equal(menu.products[0].name, "بيتزا خضار");
});
test("selects products by active category and Arabic query", () => {
  const menu = buildMenuViewModel({ categories, products });
  assert.equal(selectMenuProducts(menu, { categoryId: "c2" }).length, 1);
  assert.equal(selectMenuProducts(menu, { query: "برغر" }).length, 1);
  assert.equal(selectMenuProducts(menu, { categoryId: "c3" }).length, 0);
});
test("groups products under their categories", () => {
  const groups = groupMenuProductsByCategory(buildMenuViewModel({ categories, products }));
  assert.deepEqual(groups.map((group) => [group.id, group.products.length]), [["c1", 1], ["c2", 1]]);
});
