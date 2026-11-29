import { normalizeMenuProduct } from "./menu-domain.js";

/** Translate the observed legacy categories/products response into the isolated domain model. */
export function adaptLegacyCategory(category) {
  if (!category || typeof category !== "object" || Array.isArray(category)) throw new TypeError("بيانات التصنيف غير صالحة");
  if (typeof category.id !== "string" || !category.id || typeof category.slug !== "string" || !category.slug) throw new TypeError("معرّف التصنيف غير صالح");
  if (typeof category.name_ar !== "string" || !category.name_ar.trim()) throw new TypeError("اسم التصنيف غير صالح");
  return { id: category.id, slug: category.slug, name: category.name_ar.trim(), active: category.is_active === true, sortOrder: Number.isSafeInteger(category.sort_order) ? category.sort_order : 0 };
}

export function adaptLegacyProduct(product) {
  if (!product || typeof product !== "object" || Array.isArray(product)) throw new TypeError("بيانات المنتج غير صالحة");
  const categoryId = product.category_id || product.categories?.id;
  const categorySlug = product.categories?.slug || product.category_slug || "";
  const normalized = normalizeMenuProduct({
    id: product.id,
    categoryId,
    name: product.name_ar,
    description: product.description_ar || "",
    price: product.price_iqd,
    available: product.is_available,
    imageUrl: product.image_path || null,
  });
  const largePrice = product.large_price_iqd;
  if (largePrice !== null && largePrice !== undefined && (!Number.isSafeInteger(largePrice) || largePrice < 0)) throw new TypeError("سعر الحجم الكبير غير صالح");
  return { ...normalized, categorySlug, largePrice: largePrice ?? null, sortOrder: Number.isSafeInteger(product.sort_order) ? product.sort_order : 0 };
}
