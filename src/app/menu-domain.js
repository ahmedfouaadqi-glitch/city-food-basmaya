function text(value, field, max = 160) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) throw new TypeError(`${field} غير صالح`);
  return value.trim();
}

/** Validate and normalize public catalogue records; never invent missing price or availability. */
export function normalizeMenuProduct(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("بيانات المنتج غير صالحة");
  if (!Number.isSafeInteger(input.price) || input.price < 0) throw new TypeError("سعر المنتج غير صالح");
  if (typeof input.available !== "boolean") throw new TypeError("حالة توفر المنتج غير محددة");
  const product = {
    id: text(input.id, "معرّف المنتج", 80),
    categoryId: text(input.categoryId, "التصنيف", 80),
    name: text(input.name, "اسم المنتج", 100),
    description: typeof input.description === "string" ? input.description.trim().slice(0, 500) : "",
    price: input.price,
    available: input.available,
    imageUrl: null,
  };
  if (input.imageUrl) {
    let url;
    try { url = new URL(input.imageUrl); } catch { throw new TypeError("رابط صورة المنتج غير صالح"); }
    if (url.protocol !== "https:") throw new TypeError("يجب أن تكون صورة المنتج عبر HTTPS");
    product.imageUrl = url.toString();
  }
  return product;
}

export function filterMenuProducts(products, { categoryId = "all", query = "", availableOnly = false } = {}) {
  if (!Array.isArray(products)) throw new TypeError("قائمة المنتجات غير صالحة");
  const needle = String(query).trim().toLocaleLowerCase("ar");
  return products.filter((product) => {
    if (categoryId !== "all" && product.categoryId !== categoryId) return false;
    if (availableOnly && !product.available) return false;
    if (!needle) return true;
    return `${product.name} ${product.description}`.toLocaleLowerCase("ar").includes(needle);
  });
}
