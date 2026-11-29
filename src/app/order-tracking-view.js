import { getOrderProgress, getOrderStatusLabel } from "./order-status.js";

/** Presentation adapter for a normalized tracking result. Does not define the backend response schema. */
export function buildOrderTrackingView(order) {
  if (!order || typeof order !== "object" || Array.isArray(order)) throw new TypeError("بيانات تتبع الطلب غير صالحة");
  if (typeof order.status !== "string") throw new TypeError("حالة الطلب غير متاحة");
  const progress = getOrderProgress(order.status);
  return {
    orderNumber: typeof order.order_number === "string" ? order.order_number : "",
    status: order.status,
    statusLabel: getOrderStatusLabel(order.status),
    progress: progress.steps.map((status, index) => ({ status, label: getOrderStatusLabel(status), complete: progress.index >= index, current: progress.index === index })),
    terminal: progress.terminal,
    awaitingCustomer: progress.awaitingCustomer,
    items: Array.isArray(order.items) ? order.items : [],
    createdAt: typeof order.created_at === "string" ? order.created_at : null,
  };
}

/** Keeps tracking credentials out of URLs and validates the request before calling the API. */
export function buildTrackingRequest(orderNumber, trackingToken) {
  if (typeof orderNumber !== "string" || !orderNumber.trim() || orderNumber.length > 80) throw new TypeError("رقم الطلب غير صالح");
  if (typeof trackingToken !== "string" || !trackingToken.trim() || trackingToken.length > 512) throw new TypeError("رمز التتبع غير صالح");
  return { orderNumber: orderNumber.trim(), trackingToken: trackingToken.trim() };
}
