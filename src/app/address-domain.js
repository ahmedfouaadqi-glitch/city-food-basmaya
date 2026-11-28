function cleanText(value, field, maxLength, required = false) {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw new TypeError(`${field} يجب أن يكون نصاً`);
  const result = value.trim().split(/\\s+/).filter(Boolean).join(" ");
  if (required && !result) throw new TypeError(`${field} مطلوب`);
  if (result.length > maxLength) throw new RangeError(`${field} أطول من المسموح`);
  return result;
}

/** Normalize Basma City address data before sending it to the trusted API. */
export function normalizeBasmaAddress(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("بيانات العنوان غير صالحة");
  const address = {
    label: cleanText(input.label, "اسم العنوان", 40),
    building: cleanText(input.building, "رقم الدار أو البناية", 40, true),
    apartment: cleanText(input.apartment, "رقم الشقة", 30),
    block: cleanText(input.block, "المربع", 50, true),
    details: cleanText(input.details, "تفاصيل العنوان", 300),
  };
  if (input.coordinates !== undefined && input.coordinates !== null) {
    const { latitude, longitude } = input.coordinates;
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new RangeError("إحداثيات الموقع غير صالحة");
    }
    address.coordinates = { latitude, longitude };
  }
  return address;
}
