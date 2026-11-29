function assertAmount(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${label} must be a non-negative integer in IQD`);
}
function normalizeOptions(options = []) {
  if (!Array.isArray(options)) throw new TypeError("Options must be an array");
  return options.map((option) => {
    if (!option || typeof option.id !== "string" || !option.id) throw new TypeError("Each option requires an id");
    const priceDelta = option.priceDelta ?? 0;
    if (!Number.isSafeInteger(priceDelta)) throw new TypeError("Option priceDelta must be an integer in IQD");
    return { id: option.id, priceDelta };
  }).sort((a, b) => a.id.localeCompare(b.id));
}
export function cartLineKey(productId, options = []) {
  if (typeof productId !== "string" || !productId) throw new TypeError("Product id is required");
  return JSON.stringify([productId, normalizeOptions(options).map((option) => option.id)]);
}
/** UI estimate only. The server must re-price every order authoritatively. */
export function calculateCartSummary(lines, discount = 0) {
  if (!Array.isArray(lines)) throw new TypeError("Cart lines must be an array");
  assertAmount(discount, "Discount");
  let subtotal = 0;
  for (const line of lines) {
    if (!line || typeof line.productId !== "string" || !line.productId) throw new TypeError("Each line requires productId");
    assertAmount(line.unitPrice, "Unit price");
    if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) throw new TypeError("Quantity must be a positive integer");
    const options = normalizeOptions(line.options);
    const unit = line.unitPrice + options.reduce((sum, option) => sum + option.priceDelta, 0);
    if (!Number.isSafeInteger(unit) || unit < 0) throw new RangeError("Configured unit price is invalid");
    subtotal += unit * line.quantity;
    if (!Number.isSafeInteger(subtotal)) throw new RangeError("Subtotal exceeds safe integer range");
  }
  const appliedDiscount = Math.min(discount, subtotal);
  return { subtotal, discount: appliedDiscount, total: subtotal - appliedDiscount, currency: "IQD" };
}
