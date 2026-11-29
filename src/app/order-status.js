export const ORDER_STATUS_LABELS = Object.freeze({
  pending: "طلب جديد",
  confirmed: "تم قبول الطلب",
  modified: "بانتظار موافقتك",
  preparing: "قيد التحضير",
  out_for_delivery: "خرج للتوصيل",
  delivered: "تم التسليم",
  rejected: "مرفوض",
  cancelled: "ملغي",
});

export function getOrderStatusLabel(status) { return ORDER_STATUS_LABELS[status] || "حالة غير معروفة"; }

export function getOrderProgress(status) {
  const steps = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered"];
  if (status === "modified") return { terminal: false, awaitingCustomer: true, index: 1, steps };
  if (status === "rejected" || status === "cancelled") return { terminal: true, awaitingCustomer: false, index: -1, steps };
  return { terminal: false, awaitingCustomer: false, index: steps.indexOf(status), steps };
}
