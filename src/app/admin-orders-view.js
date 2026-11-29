import { ORDER_STATUS_LABELS } from "./order-status.js";

const ADMIN_TARGET_STATUSES = Object.freeze(["confirmed", "preparing", "out_for_delivery", "delivered", "rejected", "cancelled"]);

/** Returns only known target states exposed by the observed admin status selector. */
export function getAdminTargetStatuses() {
  return ADMIN_TARGET_STATUSES.map((value) => ({ value, label: ORDER_STATUS_LABELS[value] }));
}

/** Pure list selector; does not mutate, fetch, authorize, or persist orders. */
export function selectAdminOrders(orders, { status = "all", query = "" } = {}) {
  if (!Array.isArray(orders)) throw new TypeError("قائمة الطلبات غير صالحة");
  const needle = String(query).trim().toLocaleLowerCase("ar");
  return orders.filter((order) => {
    if (!order || typeof order !== "object" || typeof order.status !== "string") return false;
    if (status !== "all" && order.status !== status) return false;
    if (!needle) return true;
    const searchable = [order.order_number, order.customer_name, order.customer_phone]
      .filter((value) => typeof value === "string")
      .join(" ")
      .toLocaleLowerCase("ar");
    return searchable.includes(needle);
  });
}

export function summarizeAdminOrders(orders) {
  if (!Array.isArray(orders)) throw new TypeError("قائمة الطلبات غير صالحة");
  const counts = Object.fromEntries(Object.keys(ORDER_STATUS_LABELS).map((status) => [status, 0]));
  for (const order of orders) {
    if (order && Object.hasOwn(counts, order.status)) counts[order.status] += 1;
  }
  return { total: orders.length, counts };
}
