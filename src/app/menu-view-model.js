import { adaptLegacyCategory, adaptLegacyProduct } from "./legacy-adapters.js";
import { filterMenuProducts } from "./menu-domain.js";

/** Build a deterministic, UI-ready menu from the legacy response records. */
export function buildMenuViewModel({ categories = [], products = [] } = {}) {
  if (!Array.isArray(categories) || !Array.isArray(products)) throw new TypeError("بيانات القائمة غير صالحة");
  const normalizedCategories = categories.map(adaptLegacyCategory)
    .filter((category) => category.active)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "ar"));
  const allowedCategoryIds = new Set(normalizedCategories.map((category) => category.id));
  const normalizedProducts = products.map(adaptLegacyProduct)
    .filter((product) => allowedCategoryIds.has(product.categoryId))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "ar"));
  return { categories: normalizedCategories, products: normalizedProducts };
}

/** Apply category and Arabic search filters without mutating the source view model. */
export function selectMenuProducts(menu, filters = {}) {
  if (!menu || !Array.isArray(menu.products)) throw new TypeError("نموذج القائمة غير صالح");
  const categoryId = filters.categoryId ?? "all";
  if (categoryId !== "all" && !menu.categories.some((category) => category.id === categoryId)) return [];
  return filterMenuProducts(menu.products, filters);
}

export function groupMenuProductsByCategory(menu) {
  if (!menu || !Array.isArray(menu.categories) || !Array.isArray(menu.products)) throw new TypeError("نموذج القائمة غير صالح");
  return menu.categories.map((category) => ({
    ...category,
    products: menu.products.filter((product) => product.categoryId === category.id),
  }));
}
