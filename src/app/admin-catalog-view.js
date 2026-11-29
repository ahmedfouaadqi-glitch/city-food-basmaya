/** Pure selectors for the observed admin product/category screens. */
export function selectAdminProducts(products, { query = "", categoryId = "all", availability = "all" } = {}) {
  if (!Array.isArray(products)) throw new TypeError("قائمة المنتجات غير صالحة");
  const needle = String(query).trim().toLocaleLowerCase("ar");
  return products.filter((product) => {
    if (!product || typeof product !== "object") return false;
    if (categoryId !== "all" && product.category_id !== categoryId) return false;
    if (availability === "available" && product.is_available !== true) return false;
    if (availability === "unavailable" && product.is_available !== false) return false;
    if (!needle) return true;
    return [product.name_ar, product.description_ar, product.id].filter((value) => typeof value === "string").join(" ").toLocaleLowerCase("ar").includes(needle);
  });
}

export function selectAdminCategories(categories, { query = "", active = "all" } = {}) {
  if (!Array.isArray(categories)) throw new TypeError("قائمة التصنيفات غير صالحة");
  const needle = String(query).trim().toLocaleLowerCase("ar");
  return categories.filter((category) => {
    if (!category || typeof category !== "object") return false;
    if (active === "active" && category.is_active !== true) return false;
    if (active === "inactive" && category.is_active !== false) return false;
    return !needle || [category.name_ar, category.slug].filter((value) => typeof value === "string").join(" ").toLocaleLowerCase("ar").includes(needle);
  });
}

export function summarizeCatalog(products, categories) {
  if (!Array.isArray(products) || !Array.isArray(categories)) throw new TypeError("بيانات القائمة غير صالحة");
  return {
    products: products.length,
    availableProducts: products.filter((item) => item?.is_available === true).length,
    unavailableProducts: products.filter((item) => item?.is_available === false).length,
    categories: categories.length,
    activeCategories: categories.filter((item) => item?.is_active === true).length,
  };
}
