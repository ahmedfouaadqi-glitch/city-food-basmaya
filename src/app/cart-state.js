import { cartLineKey, calculateCartSummary } from "./cart-domain.js";

function cloneLine(line) {
  if (!line || typeof line !== "object" || Array.isArray(line)) throw new TypeError("بيانات عنصر السلة غير صالحة");
  if (typeof line.productId !== "string" || !line.productId) throw new TypeError("معرّف المنتج مطلوب");
  if (!Number.isSafeInteger(line.unitPrice) || line.unitPrice < 0) throw new TypeError("سعر المنتج غير صالح");
  if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) throw new TypeError("كمية المنتج غير صالحة");
  const options = Array.isArray(line.options) ? line.options.map((option) => ({ ...option })) : [];
  return { ...line, options };
}

/** Pure cart state operations. Callers own React/UI state and persistence. */
export function addCartItem(lines, item) {
  if (!Array.isArray(lines)) throw new TypeError("السلة غير صالحة");
  const incoming = cloneLine(item);
  const key = cartLineKey(incoming.productId, incoming.options);
  const index = lines.findIndex((line) => cartLineKey(line.productId, line.options) === key);
  if (index < 0) return [...lines.map(cloneLine), incoming];
  return lines.map((line, i) => i === index ? { ...cloneLine(line), quantity: line.quantity + incoming.quantity } : cloneLine(line));
}

export function setCartItemQuantity(lines, key, quantity) {
  if (!Array.isArray(lines)) throw new TypeError("السلة غير صالحة");
  if (typeof key !== "string" || !key) throw new TypeError("معرّف عنصر السلة غير صالح");
  if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 99) throw new RangeError("الكمية يجب أن تكون بين صفر و99");
  return lines.flatMap((line) => cartLineKey(line.productId, line.options) !== key ? [cloneLine(line)] : quantity === 0 ? [] : [{ ...cloneLine(line), quantity }]);
}

export function removeCartItem(lines, key) { return setCartItemQuantity(lines, key, 0); }

export function getCartView(lines, discount = 0) {
  const safeLines = lines.map(cloneLine);
  return { lines: safeLines.map((line) => ({ ...line, key: cartLineKey(line.productId, line.options) })), summary: calculateCartSummary(safeLines, discount), itemCount: safeLines.reduce((sum, line) => sum + line.quantity, 0) };
}

/** Optional persistence adapter. Storage key is supplied by caller; no browser globals are assumed. */
export function createCartPersistence({ storage, key }) {
  if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function" || typeof storage.removeItem !== "function") throw new TypeError("واجهة التخزين غير متاحة");
  if (typeof key !== "string" || !key.trim()) throw new TypeError("مفتاح تخزين السلة مطلوب");
  return {
    load() {
      try {
        const raw = storage.getItem(key);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.lines)) return [];
        return parsed.lines.map(cloneLine);
      } catch { return []; }
    },
    save(lines) {
      if (!Array.isArray(lines)) throw new TypeError("السلة غير صالحة");
      storage.setItem(key, JSON.stringify({ version: 1, lines: lines.map(cloneLine) }));
    },
    clear() { storage.removeItem(key); },
  };
}
