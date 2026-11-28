export const ORDER_STATUS_LABELS = Object.freeze({
  placed: "بانتظار قبول المطعم",
  accepted: "تم قبول الطلب",
  rejected: "تم رفض الطلب",
  preparing: "قيد التحضير",
  ready: "الطلب جاهز",
  out_for_delivery: "خرج للتوصيل",
  delivered: "تم التسليم",
  cancelled: "تم إلغاء الطلب",
});

export function getOrderStatusLabel(status) {
  return ORDER_STATUS_LABELS[status] || "حالة غير معروفة";
}

export function getOrderProgress(status) {
  const steps = ["placed", "accepted", "preparing", "ready", "out_for_delivery", "delivered"];
  if (status === "rejected" || status === "cancelled") return { terminal: true, index: -1, steps };
  return { terminal: false, index: steps.indexOf(status), steps };
}
