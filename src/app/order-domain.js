const TRANSITIONS = {
  pending: new Set(["confirmed", "rejected", "cancelled"]),
  confirmed: new Set(["preparing", "cancelled"]),
  preparing: new Set(["out_for_delivery", "cancelled"]),
  out_for_delivery: new Set(["delivered"]),
  modified: new Set(["confirmed", "cancelled"]),
  delivered: new Set(),
  rejected: new Set(),
  cancelled: new Set(),
};
const TERMINAL = new Set(["delivered", "rejected", "cancelled"]);

export function canTransitionOrder(from, to) { return Boolean(TRANSITIONS[from]?.has(to)); }

/** Client-side workflow guard aligned with observed CITY FOOD API status values.
 * This does not authenticate staff or persist an order transition.
 */
export function transitionOrder(order, nextStatus, { actorRole, reason = "" } = {}) {
  if (!order || typeof order !== "object" || Array.isArray(order)) throw new TypeError("بيانات الطلب غير صالحة");
  if (typeof order.id !== "string" || !order.id) throw new TypeError("معرّف الطلب مطلوب");
  if (!canTransitionOrder(order.status, nextStatus)) throw new Error("انتقال حالة الطلب غير مسموح");
  if (["confirmed", "preparing", "out_for_delivery", "delivered", "rejected"].includes(nextStatus) && !["admin", "operator"].includes(actorRole)) throw new Error("هذه العملية تتطلب صلاحية موظف");
  if (nextStatus === "cancelled" && !["customer", "admin", "operator"].includes(actorRole)) throw new Error("صلاحية إلغاء الطلب غير كافية");
  if (["rejected", "cancelled"].includes(nextStatus) && (typeof reason !== "string" || !reason.trim())) throw new TypeError("سبب الرفض أو الإلغاء مطلوب");
  return { ...order, status: nextStatus, lastTransition: { from: order.status, to: nextStatus, reason: reason.trim(), actorRole } };
}

export function isTerminalOrderStatus(status) { return TERMINAL.has(status); }
