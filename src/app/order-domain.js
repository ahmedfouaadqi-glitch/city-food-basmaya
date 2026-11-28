const TRANSITIONS = {
  placed: new Set(["accepted", "rejected", "cancelled"]),
  accepted: new Set(["preparing", "cancelled"]),
  preparing: new Set(["ready", "cancelled"]),
  ready: new Set(["out_for_delivery", "delivered", "cancelled"]),
  out_for_delivery: new Set(["delivered"]),
  delivered: new Set(),
  rejected: new Set(),
  cancelled: new Set(),
};
const TERMINAL = new Set(["delivered", "rejected", "cancelled"]);

export function canTransitionOrder(from, to) {
  return Boolean(TRANSITIONS[from]?.has(to));
}

/** Pure transition validator. Persistence, actor authorization and audit writes belong to a trusted server. */
export function transitionOrder(order, nextStatus, { actorRole, reason = "" } = {}) {
  if (!order || typeof order !== "object" || Array.isArray(order)) throw new TypeError("بيانات الطلب غير صالحة");
  if (typeof order.id !== "string" || !order.id) throw new TypeError("معرّف الطلب مطلوب");
  if (!canTransitionOrder(order.status, nextStatus)) throw new Error("انتقال حالة الطلب غير مسموح");
  if (["accepted", "rejected", "preparing", "ready", "out_for_delivery", "delivered"].includes(nextStatus) && !["admin", "operator"].includes(actorRole)) {
    throw new Error("هذه العملية تتطلب صلاحية موظف");
  }
  if (nextStatus === "cancelled" && !["customer", "admin", "operator"].includes(actorRole)) throw new Error("صلاحية إلغاء الطلب غير كافية");
  if (nextStatus === "rejected" || nextStatus === "cancelled") {
    if (typeof reason !== "string" || !reason.trim()) throw new TypeError("سبب الرفض أو الإلغاء مطلوب");
  }
  return { ...order, status: nextStatus, lastTransition: { from: order.status, to: nextStatus, reason: reason.trim(), actorRole } };
}

export function isTerminalOrderStatus(status) { return TERMINAL.has(status); }
