function requiredText(value, field, maxLength) {
  if (typeof value !== "string") throw new TypeError(`${field} مطلوب`);
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength) throw new TypeError(`${field} غير صالح`);
  return normalized;
}

/** Build the exact customer-order request shape observed in the existing storefront.
 * Server must still validate customer identity, product prices, availability and delivery.
 */
export function buildCheckoutPayload(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("بيانات الطلب غير صالحة");
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) throw new TypeError("السلة فارغة أو تحتوي عدداً غير صالح من الأصناف");
  const address = input.address || {};
  const items = input.items.map((item) => {
    if (!item || typeof item.productId !== "string" || !item.productId.trim()) throw new TypeError("معرّف المنتج غير صالح");
    if (!Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 30) throw new RangeError("كمية المنتج يجب أن تكون بين 1 و30");
    if (!["regular", "large"].includes(item.size)) throw new TypeError("حجم المنتج غير صالح");
    return { productId: item.productId, quantity: item.quantity, size: item.size };
  });
  return {
    customerName: requiredText(input.customerName, "اسم العميل", 100),
    customerPhone: requiredText(input.customerPhone, "رقم الهاتف", 30),
    address: {
      buildingLetter: requiredText(address.buildingLetter, "حرف البناية", 20),
      buildingNumber: requiredText(address.buildingNumber, "رقم البناية", 30),
      apartmentNumber: requiredText(address.apartmentNumber, "رقم الشقة", 30),
    },
    note: typeof input.note === "string" ? input.note.trim().slice(0, 500) : "",
    items,
  };
}
